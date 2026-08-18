// ═══════════════════════════════════════════════════════════════════════════
// llmClient.js — Base44 InvokeLLM layer
// All reasoning goes through the `detectiveLLM` backend function, which uses
// the built-in Base44 InvokeLLM integration. No external API keys.
// ═══════════════════════════════════════════════════════════════════════════

import { base44 } from '@/api/base44Client';

// 当前界面语言 — 决定 LLM 输出语言（由界面在语言切换时设置）
let currentLang = 'zh';
export function setLLMLang(lang) { currentLang = lang === 'en' ? 'en' : 'zh'; }

// Calls a named reasoning task on the backend. Returns plain text.
async function llmText(task, payload) {
  const res = await base44.functions.invoke('detectiveLLM', { task, payload: { ...payload, lang: currentLang } });
  if (res.data?.error) throw new Error(res.data.error);
  return res.data?.text || '';
}

// Calls a named reasoning task that returns structured JSON.
async function llmJson(task, payload) {
  const res = await base44.functions.invoke('detectiveLLM', { task, payload: { ...payload, lang: currentLang } });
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
    linked_core_pairs: gameState?.linked_core_pairs || [],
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

// ── Link Check — 推理连线判定 ─────────────────────────────────────────────
export async function linkCheck({ clueA, clueB, caseData, synergyActive }) {
  const result = await llmJson('link_check', {
    truth_summary: caseData.truth_summary,
    clue_a_keyword: clueA.keyword,
    clue_a_desc: clueA.description,
    clue_b_keyword: clueB.keyword,
    clue_b_desc: clueB.description,
    synergy_active: !!synergyActive,
  });
  if (!result || typeof result.is_valid !== 'boolean') {
    return { is_valid: false, reveal: currentLang === 'en' ? 'Deduction check failed, please retry.' : '推理验证失败，请重试。' };
  }
  return result;
}

// ── 决策卡牌生成 ───────────────────────────────────────────────────────────
export async function generateDecisionCards({ gameState, caseData, thoughtProcess }) {
  const knownClues = (gameState.unlocked_clues || []).map(id => {
    const c = caseData.clue_dictionary?.find(x => x.clue_id === id);
    return c ? c.keyword : id;
  });
  const result = await llmJson('generate_decision_cards', {
    case_title: caseData.title,
    scene_description: caseData.scene?.description || '',
    known_clues: knownClues,
    confusion_score: gameState.confusion_score || 0,
    action_points_left: gameState.action_points_left || 0,
    turn_count: gameState.turn_count || 0,
    thought_process: thoughtProcess || '',
  });
  return Array.isArray(result?.cards) && result.cards.length ? result.cards.slice(0, 3) : null;
}

// ── 推理重演过场叙事 ───────────────────────────────────────────────────────
export async function linkCinematic({ clueA, clueB, caseData, fragmentsFound, fragmentsTotal = 7 }) {
  const result = await llmJson('link_cinematic', {
    truth_summary: caseData.truth_summary,
    clue_a_keyword: clueA.keyword,
    clue_a_desc: clueA.description,
    clue_b_keyword: clueB.keyword,
    clue_b_desc: clueB.description,
    fragments_found: fragmentsFound || 0,
    fragments_total: fragmentsTotal,
  });
  if (!result?.narrative) return null;
  return {
    ...result,
    hidden_ending_progress: Math.min(fragmentsTotal, Math.max((fragmentsFound || 0) + 1, result.hidden_ending_progress || 0)),
  };
}

// ── NPC Dialogue ──────────────────────────────────────────────────────────
export async function getNPCDialogue({ npcId, agentStatement, gameState, caseData, agentStrategy, emotionLevel = 'calm', refusesTopic = null }) {
  const npc = caseData.npcs?.find(n => n.npc_id === npcId);
  if (!npc) return { response: 'No response.', npc_name: 'Unknown' };

  const knownClues = (gameState.unlocked_clues || []).map(id => {
    const c = caseData.clue_dictionary?.find(x => x.clue_id === id);
    return c ? c.keyword : id;
  });

  const main = await llmJson('npc', {
    npc_name: npc.name,
    npc_role: npc.role,
    npc_personality: npc.personality,
    npc_hidden_motive: npc.hidden_motive,
    npc_public_persona: npc.public_persona,
    known_clues: knownClues,
    agent_statement: agentStatement,
    emotion_level: emotionLevel,
    refuses_topic: refusesTopic,
  });
  const response = main?.response || (currentLang === 'en' ? '...silence.' : '……沉默。');
  const emotionShift = Number(main?.emotion_shift) || 0;

  // 破防审讯技能：NPC 回避时自动追问，概率揭示新线索
  const fx = agentStrategy?.skill_effects || {};
  if (fx.interrogation_bonus && Math.random() < fx.interrogation_bonus) {
    const allIds = caseData.clue_dictionary?.map(c => c.clue_id) || [];
    const locked = allIds.filter(id => !(gameState.unlocked_clues || []).includes(id));
    if (locked.length > 0) {
      const bonusClueId = locked[Math.floor(Math.random() * locked.length)];
      const followupRes = await llmJson('npc', {
        npc_name: npc.name,
        npc_role: npc.role,
        npc_personality: npc.personality,
        npc_hidden_motive: npc.hidden_motive,
        npc_public_persona: npc.public_persona,
        known_clues: knownClues,
        agent_statement: `（探员发动破防审讯，步步紧逼）你在回避什么？我看到你的微表情了。关于「${caseData.clue_dictionary?.find(c => c.clue_id === bonusClueId)?.keyword || '那件事'}」，说实话。`,
        emotion_level: emotionLevel,
      });
      return {
        response, npc_name: npc.name, emotion_shift: Math.min(1, emotionShift + 1),
        followup: followupRes?.response || '', bonus_clue: bonusClueId,
      };
    }
  }

  return { response, npc_name: npc.name, emotion_shift: emotionShift };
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