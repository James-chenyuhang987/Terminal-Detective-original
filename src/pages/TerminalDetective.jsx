import React, { useState } from 'react';
import AgentLobby from '@/components/game/AgentLobby';
import InvestigationTerminal from '@/components/game/InvestigationTerminal';
import GameLanding from '@/components/game/GameLanding';
import CaseSelect from '@/components/game/CaseSelect';
import DetectiveHome from '@/components/game/DetectiveHome';
import DetectiveRegistration from '@/components/game/DetectiveRegistration';
import { loadProfile, saveProfile } from '@/game/playerProfile';

export default function TerminalDetective() {
  const [screen, setScreen] = useState('LANDING');
  const [agentStrategy, setAgentStrategy] = useState(null);
  const [selectedCase, setSelectedCase] = useState(null);
  const [regBusy, setRegBusy] = useState(false);

  const handleStart = async () => {
    const profile = await loadProfile();
    setScreen(profile.detective_name ? 'HOME' : 'REGISTRATION');
  };

  const handleRegister = async (identity) => {
    setRegBusy(true);
    const profile = await loadProfile();
    await saveProfile({ ...profile, ...identity });
    setRegBusy(false);
    setScreen('HOME');
  };

  const handleDeploy = (strategy) => {
    setAgentStrategy(strategy);
    setScreen('CASE_SELECT');
  };

  const handleCaseSelect = (caseData) => {
    setSelectedCase(caseData);
    setScreen('GAME');
  };

  if (screen === 'LANDING')      return <GameLanding onStart={handleStart} />;
  if (screen === 'REGISTRATION') return (
    <DetectiveRegistration
      onConfirm={handleRegister}
      onBack={() => setScreen('LANDING')}
      busy={regBusy}
    />
  );
  if (screen === 'HOME')        return (
    <DetectiveHome
      onEnterLobby={() => setScreen('LOBBY')}
      onOpenCases={() => setScreen('LOBBY')}
      onRegister={() => setScreen('REGISTRATION')}
    />
  );
  if (screen === 'LOBBY')       return <AgentLobby onDeploy={handleDeploy} onBack={() => setScreen('HOME')} />;
  if (screen === 'CASE_SELECT') return (
    <CaseSelect
      onSelect={handleCaseSelect}
      onBack={() => setScreen('LOBBY')}
    />
  );

  return (
    <InvestigationTerminal
      agentStrategy={agentStrategy}
      selectedCase={selectedCase}
      onGameEnd={() => setScreen('HOME')}
      onBackToLobby={() => setScreen('LOBBY')}
    />
  );
}