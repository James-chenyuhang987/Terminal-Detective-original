// ═══════════════════════════════════════════════════════════════════════════
// llmClient.js — Base44 InvokeLLM layer
// All reasoning goes through the `detectiveLLM` backend function, which uses
// the built-in Base44 InvokeLLM integration. No external API keys.
// ═══════════════════════════════════════════════════════════════════════════

import { base44 } from '@/api/base44Client';

// Calls a named reasoning task on the backend. Returns plain text.
async function llmText(task, payload) {
  const res = await base44.functions.invoke('detectiveLLM', { task, payload });
  if (res.data?.error) throw new Error(res.data.error);
  return res.data?.text || '';
}

// Calls a named reasoning task that returns structured JSON.
async function llmJson(task, payload) {
  const res = await base44.functions.invoke('detectiveLLM', { task, payload });
  if (res.data?.error) throw new Error(res.data.error);
  return res.data?.data || null;
}

// ── Think Phase — streaming with typewriter ───────────────────────────────
export async function streamThink({ gameState, agentStrategy, chatHistory, banList, observation, onChunk, onDone, signal }) {
  const agent = agentStrategy?.team?.[0] || agentStrategy || {};

  const text = await llmText('think', {
    agent: {
      agent_id: agent.agent_id,
      role: agent.role,
      base_stance: agent.base_stance,
      logic_power: agent.combat_attributes?.logic_power,
      observation_focus: agent.combat_attributes?.observation_focus,
    },
    chat_history: (chatHistory || []).slice(-6).map(h => ({ role: h.role, content: h.content })),
    observation,
    unlocked_clues: gameState?.unlocked_clues || [],
    ban_list: banList || [],
    confusion_score: gameState?.confusion_score || 0,
    turn_count: gameState?.turn_count || 1,
  });

  let i = 0;
  return new Promise((resolve) => {
    if (signal?.aborted) { onDone(text); resolve(text); return; }
    const interval = setInterval(() => {
      if (signal?.aborted || i >= text.length) {
        clearInterval(interval);
        onDone(text);
        resolve(text);
        return;
      }
      onChunk(text[i]);
      i++;
    }, 15);
  });
}

export async function streamThinkSSE({ gameState, agentStrategy, chatHistory, banList, observation, onChunk, onDone, signal }) {
  return streamThink({ gameState, agentStrategy, chatHistory, banList, observation, onChunk, onDone, signal });
}

// ── Act Phase ─────────────────────────────────────────────────────────────
export async function getAction({ thoughtProcess, gameState }) {
  return llmText('action', {
    thought_process: thoughtProcess,
    unlocked_clues: gameState?.unlocked_clues || [],
    turn_count: gameState?.turn_count || 0,
  });
}

// ── Settlement — GM resolves action ──────────────────────────────────────
export async function settleAction({ actionName, gameState, caseData, isIllegal = false }) {
  const knownClues = (gameState.unlocked_clues || []).map(id => {
    const c = caseData.clue_dictionary?.find(x => x.clue_id === id);
    return c ? `${c.keyword}` : id;
  });

  const allClueIds = caseData.clue_dictionary?.map(c => c.clue_id) || [];
  const lockedClues = allClueIds.filter(id => !gameState.unlocked_clues?.includes(id));
  const randomNewClue = !isIllegal && Math.random() < 0.4 && lockedClues.length > 0
    ? lockedClues[Math.floor(Math.random() * lockedClues.length)]
    : null;

  const narration = await llmText('settle', {
    case_title: caseData.title,
    scene_description: caseData.scene?.description || '',
    action_name: actionName,
    known_clues: knownClues,
    turn_count: gameState.turn_count,
    is_illegal: isIllegal,
    hint_keyword: randomNewClue
      ? (caseData.clue_dictionary?.find(c => c.clue_id === randomNewClue)?.keyword || randomNewClue)
      : null,
  });

  const confusionIncrease = isIllegal ? 8 : Math.floor(Math.random() * 6);
  const newClues = randomNewClue ? [randomNewClue] : [];

  return {
    action_narration: narration,
    new_clues: newClues,
    confusion_increase: confusionIncrease,
    ap_cost: isIllegal ? 2 : 1,
    is_trap: isIllegal && Math.random() < 0.3,
    trap_narration: isIllegal ? 'Invalid action triggered an adversarial response!' : null,
  };
}

// ── NPC Dialogue ──────────────────────────────────────────────────────────
export async function getNPCDialogue({ npcId, agentStatement, gameState, caseData }) {
  const npc = caseData.npcs?.find(n => n.npc_id === npcId);
  if (!npc) return { response: 'No response.', npc_name: 'Unknown' };

  const knownClues = (gameState.unlocked_clues || []).map(id => {
    const c = caseData.clue_dictionary?.find(x => x.clue_id === id);
    return c ? c.keyword : id;
  });

  const response = await llmText('npc', {
    npc_name: npc.name,
    npc_role: npc.role,
    npc_personality: npc.personality,
    npc_hidden_motive: npc.hidden_motive,
    npc_public_persona: npc.public_persona,
    known_clues: knownClues,
    agent_statement: agentStatement,
  });

  return { response, npc_name: npc.name };
}

// ── Judge Evaluation ──────────────────────────────────────────────────────
export async function judgeReport({ playerReport, caseData }) {
  const result = await llmJson('judge', {
    truth_summary: caseData.truth_summary,
    player_report: playerReport,
  });

  if (!result || typeof result.score !== 'string') {
    return { score: 'C', is_passed: false, critique: 'Unable to evaluate report. Please try again.' };
  }
  return result;
}

// ── Branch Check ──────────────────────────────────────────────────────────
export async function branchCheck({ playerReport, caseData }) {
  const branchIds = Object.keys(caseData.branches || {});
  if (branchIds.length === 0) return { is_absurd: false };

  const result = await llmJson('branch', {
    player_report: playerReport,
    branch_triggers: Object.values(caseData.branch_triggers || {}).map(v => v.condition_description),
    branch_ids: branchIds,
  });

  return result || { is_absurd: false };
}

// ── Summarize ─────────────────────────────────────────────────────────────
export async function summarizeHistory({ history, agentName }) {
  return llmText('summarize', {
    agent_name: agentName,
    history: (history || []).map(h => `${h.role}: ${h.content}`),
  });
}

// ── Action Tag Parser ─────────────────────────────────────────────────────
export function parseActionTag(text) {
  const match = text.match(/\[ACTION:\s*([^\]]+)\]/i);
  return match ? match[1].trim().toLowerCase().replace(/\s+/g, '_') : null;
}