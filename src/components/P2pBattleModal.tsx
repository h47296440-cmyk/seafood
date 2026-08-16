import React, { useState, useEffect, useRef } from 'react';
import { PlayerState, PlayerCreature, ElementType } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { CreatureAvatar } from './CreatureAvatar';
import { getHabitatEffectiveness } from '../utils/habitat';
import { soundManager } from '../utils/audio';
import confetti from 'canvas-confetti';
import Peer, { DataConnection } from 'peerjs';
import {
  Wifi,
  Copy,
  Check,
  Zap,
  Shield,
  Heart,
  RotateCw,
  Trophy,
  X,
  MessageCircle,
  Play,
  Users,
  Swords,
  Sparkles,
} from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onClose: () => void;
  onRewardCoins: (amount: number) => void;
  onRewardPearls: (amount: number) => void;
}

interface PeerBattleCreature {
  instanceId: string;
  baseId: string;
  name: string;
  level: number;
  currentHp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  element: ElementType;
  habitat: 'sea' | 'land' | 'sky';
  attackTimer: number;
  soulGauge: number;
  skillName: string;
  skillPower: number;
  svgType: string;
}

type P2pStep = 'lobby' | 'hosting' | 'joining' | 'ready_room' | 'battle' | 'result';

interface P2pMessage {
  type:
    | 'HANDSHAKE'
    | 'READY'
    | 'ATTACK'
    | 'SOULTIMATE'
    | 'EMOTE'
    | 'SYNC_HP'
    | 'REMATCH_REQ'
    | 'SURRENDER';
  playerName?: string;
  team?: PeerBattleCreature[];
  attackerIdx?: number;
  targetIdx?: number;
  damage?: number;
  crit?: boolean;
  skillName?: string;
  skillPower?: number;
  emote?: string;
  teamHp?: number[];
}

export const P2pBattleModal: React.FC<Props> = ({
  playerState,
  onClose,
  onRewardCoins,
  onRewardPearls,
}) => {
  const [step, setStep] = useState<P2pStep>('lobby');
  const [roomId, setRoomId] = useState<string>('');
  const [inputRoomId, setInputRoomId] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<string>('待機中');
  const [opponentName, setOpponentName] = useState<string>('ライバル');
  const [isHost, setIsHost] = useState<boolean>(false);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [opponentReady, setOpponentReady] = useState<boolean>(false);
  const [isPracticeMode, setIsPracticeMode] = useState<boolean>(false);

  // Teams in battle
  const [myTeam, setMyTeam] = useState<PeerBattleCreature[]>([]);
  const [opponentTeam, setOpponentTeam] = useState<PeerBattleCreature[]>([]);
  const [battleLog, setBattleLog] = useState<string[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<
    { id: string; text: string; color: string; isOpponent: boolean }[]
  >([]);
  const [activeEmote, setActiveEmote] = useState<{ text: string; isOpponent: boolean } | null>(
    null
  );
  const [battleWinner, setBattleWinner] = useState<'me' | 'opponent' | null>(null);

  const peerRef = useRef<Peer | null>(null);
  const connRef = useRef<DataConnection | null>(null);
  const battleIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Generate our player's 3-creature front battle team
  const buildMyTeam = (): PeerBattleCreature[] => {
    const frontIds = (playerState.team || []).slice(0, 3).filter((id): id is string => Boolean(id));
    const creatures: PlayerCreature[] = frontIds
      .map((id) => playerState.inventory.find((c) => c.instanceId === id))
      .filter((c): c is PlayerCreature => Boolean(c));

    // Fallback if less than 3 assigned
    let list = [...creatures];
    if (list.length < 3) {
      const unused = playerState.inventory.filter((c) => !frontIds.includes(c.instanceId));
      list = [...list, ...unused.slice(0, 3 - list.length)];
    }

    return list.map((c) => {
      const base = CREATURE_DATABASE[c.baseId] || {
        name: 'ツナボーイ',
        element: 'water',
        habitat: 'sea',
        baseHp: 100,
        baseAtk: 20,
        baseDef: 10,
        baseSpd: 15,
        skillName: 'アタック',
        skillPower: 50,
        svgType: 'tuna',
      };
      return {
        instanceId: c.instanceId,
        baseId: c.baseId,
        name: c.nickname || base.name,
        level: c.level,
        currentHp: c.stats.hp,
        maxHp: c.stats.hp,
        atk: c.stats.atk,
        def: c.stats.def,
        spd: c.stats.spd,
        element: base.element,
        habitat: base.habitat || 'sea',
        attackTimer: 0,
        soulGauge: 0,
        skillName: base.skillName || '奥義バースト',
        skillPower: base.skillPower || 80,
        svgType: base.svgType || 'tuna',
      };
    });
  };

  const addFloating = (text: string, color: string, isOpponent: boolean) => {
    const id = `${Date.now()}_${Math.random()}`;
    setFloatingTexts((prev) => [...prev, { id, text, color, isOpponent }]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
    }, 1200);
  };

  const logMessage = (msg: string) => {
    setBattleLog((prev) => [msg, ...prev].slice(0, 20));
  };

  const sendPeerData = (data: P2pMessage) => {
    if (connRef.current && connRef.current.open) {
      try {
        connRef.current.send(data);
      } catch (err) {
        console.error('Error sending P2P message:', err);
      }
    }
  };

  // Setup Peer connection handler
  const setupConnectionEvents = (conn: DataConnection) => {
    connRef.current = conn;
    conn.on('open', () => {
      setConnectionStatus('接続完了！対戦相手と同期中...');
      soundManager.playVictory();
      setStep('ready_room');

      // Send initial handshake
      const team = buildMyTeam();
      setMyTeam(team);
      conn.send({
        type: 'HANDSHAKE',
        playerName: 'プレイヤー',
        team,
      });
    });

    conn.on('data', (raw: any) => {
      const msg = raw as P2pMessage;
      handleReceivedMessage(msg);
    });

    conn.on('close', () => {
      setConnectionStatus('対戦相手との通信が切断されました');
      logMessage('⚠️ 相手が切断しました');
    });

    conn.on('error', (err) => {
      console.error('DataConnection error:', err);
      setConnectionStatus(`通信エラー: ${err}`);
    });
  };

  // Handle incoming P2P messages
  const handleReceivedMessage = (msg: P2pMessage) => {
    switch (msg.type) {
      case 'HANDSHAKE':
        if (msg.playerName) setOpponentName(msg.playerName);
        if (msg.team) setOpponentTeam(msg.team);
        break;

      case 'READY':
        setOpponentReady(true);
        break;

      case 'ATTACK':
        if (msg.attackerIdx !== undefined && msg.targetIdx !== undefined && msg.damage) {
          const dmg = msg.damage;
          const crit = msg.crit;
          setMyTeam((prev) => {
            const next = [...prev];
            if (next[msg.targetIdx!]) {
              next[msg.targetIdx!].currentHp = Math.max(0, next[msg.targetIdx!].currentHp - dmg);
            }
            return next;
          });
          soundManager.playHitDamage();
          addFloating(`-${dmg} ${crit ? '💥会心' : ''}`, '#ef4444', false);
          logMessage(`💢 相手の攻撃！味方が ${dmg} ダメージ被弾！`);
        }
        break;

      case 'SOULTIMATE':
        if (msg.skillName && msg.damage) {
          const dmg = msg.damage;
          soundManager.playSoultimate();
          confetti({ particleCount: 30, spread: 50 });
          setMyTeam((prev) =>
            prev.map((c) => ({
              ...c,
              currentHp: Math.max(0, c.currentHp - Math.floor(dmg / 2)),
            }))
          );
          addFloating(`⚡${msg.skillName}! -${dmg}`, '#ec4899', false);
          logMessage(`👑 相手の必殺技【${msg.skillName}】発動！大打撃！`);
        }
        break;

      case 'EMOTE':
        if (msg.emote) {
          setActiveEmote({ text: msg.emote, isOpponent: true });
          soundManager.playClick();
          setTimeout(() => setActiveEmote(null), 2500);
        }
        break;

      case 'SYNC_HP':
        if (msg.teamHp) {
          setOpponentTeam((prev) =>
            prev.map((c, i) => ({
              ...c,
              currentHp: msg.teamHp![i] !== undefined ? msg.teamHp![i] : c.currentHp,
            }))
          );
        }
        break;

      case 'REMATCH_REQ':
        soundManager.playClick();
        logMessage('🔄 相手から再戦リクエストが届きました！');
        setBattleWinner(null);
        setStep('ready_room');
        setIsReady(false);
        setOpponentReady(false);
        break;

      default:
        break;
    }
  };

  // Start Hosting
  const handleCreateRoom = () => {
    setIsHost(true);
    setStep('hosting');
    const randomCode = `ROYA-${Math.floor(1000 + Math.random() * 9000)}`;
    setRoomId(randomCode);
    setConnectionStatus('📡 P2P通信サーバーに登録中...');

    try {
      const peer = new Peer(randomCode, {
        debug: 1,
      });
      peerRef.current = peer;

      peer.on('open', (id) => {
        setRoomId(id);
        setConnectionStatus('ルーム作成完了！相手の参加を待っています...');
        soundManager.playClick();
      });

      peer.on('connection', (conn) => {
        setupConnectionEvents(conn);
      });

      peer.on('error', (err) => {
        console.error('Peer error:', err);
        setConnectionStatus(`待機中 (接続再試行中...)`);
      });
    } catch (e) {
      console.error('Failed to create Peer:', e);
      setConnectionStatus('P2P初期化エラー');
    }
  };

  // Join Room
  const handleJoinRoom = () => {
    if (!inputRoomId.trim()) return;
    setIsHost(false);
    setStep('joining');
    const formattedId = inputRoomId.trim().toUpperCase();
    setConnectionStatus(`📡 ルーム [${formattedId}] に接続中...`);

    try {
      const guestPeerId = `GUEST-${Math.floor(1000 + Math.random() * 9000)}`;
      const peer = new Peer(guestPeerId, { debug: 1 });
      peerRef.current = peer;

      peer.on('open', () => {
        const conn = peer.connect(formattedId);
        setupConnectionEvents(conn);
      });

      peer.on('error', (err) => {
        console.error('Peer join error:', err);
        setConnectionStatus(`接続失敗: ルームIDを確認してください`);
      });
    } catch (e) {
      console.error('Failed to join Peer:', e);
      setConnectionStatus('参加エラー');
    }
  };

  // Offline / Practice AI Match
  const handleStartPractice = () => {
    setIsPracticeMode(true);
    const my = buildMyTeam();
    setMyTeam(my);
    setOpponentName('PAC-MAN & ゴースト軍団 🟡');
    setOpponentTeam([
      {
        instanceId: 'ai_pacman',
        baseId: 'pacman_hero',
        name: '【コラボ】パックマン',
        level: Math.max(20, (my[0]?.level || 10) + 2),
        currentHp: 850,
        maxHp: 850,
        atk: 180,
        def: 130,
        spd: 115,
        element: 'cosmic',
        habitat: 'land',
        attackTimer: 0,
        soulGauge: 0,
        skillName: 'パックマン・フィーバーバイト',
        skillPower: 380,
        svgType: 'pacman',
      },
      {
        instanceId: 'ai_blinky',
        baseId: 'pacman_blinky',
        name: 'アカベエ (Blinky)',
        level: Math.max(18, (my[0]?.level || 10)),
        currentHp: 520,
        maxHp: 520,
        atk: 130,
        def: 75,
        spd: 95,
        element: 'flame',
        habitat: 'land',
        attackTimer: 0,
        soulGauge: 0,
        skillName: 'シャドウ・アクセルチェイス',
        skillPower: 160,
        svgType: 'pacman_blinky',
      },
      {
        instanceId: 'ai_pinky',
        baseId: 'pacman_pinky',
        name: 'ピンキー (Pinky)',
        level: Math.max(18, (my[0]?.level || 10)),
        currentHp: 500,
        maxHp: 500,
        atk: 115,
        def: 85,
        spd: 105,
        element: 'cosmic',
        habitat: 'land',
        attackTimer: 0,
        soulGauge: 0,
        skillName: 'アンブッシュ・スウィートワープ',
        skillPower: 150,
        svgType: 'pacman_pinky',
      },
    ]);
    setStep('battle');
    soundManager.playFanfare();
  };

  // Ready in lobby
  const handleToggleReady = () => {
    const next = !isReady;
    setIsReady(next);
    soundManager.playClick();
    sendPeerData({ type: 'READY' });
  };

  // Start battle when both ready
  useEffect(() => {
    if (step === 'ready_room' && isReady && opponentReady) {
      setStep('battle');
      soundManager.playFanfare();
      logMessage('⚔️ P2Pオンラインリアルタイムバトル開始！');
    }
  }, [step, isReady, opponentReady]);

  // Battle loop for Timers & Actions
  useEffect(() => {
    if (step !== 'battle') {
      if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
      return;
    }

    battleIntervalRef.current = setInterval(() => {
      // 1. Check Win / Lose
      setMyTeam((currentMy) => {
        setOpponentTeam((currentOpp) => {
          const myAlive = currentMy.some((c) => c.currentHp > 0);
          const oppAlive = currentOpp.some((c) => c.currentHp > 0);

          if (!myAlive && oppAlive && !battleWinner) {
            setBattleWinner('opponent');
            setStep('result');
            soundManager.playDefeat();
            return currentOpp;
          }

          if (!oppAlive && myAlive && !battleWinner) {
            setBattleWinner('me');
            setStep('result');
            soundManager.playVictory();
            confetti({ particleCount: 150, spread: 80 });
            onRewardCoins(25000);
            onRewardPearls(1500);
            return currentOpp;
          }

          return currentOpp;
        });
        return currentMy;
      });

      // 2. Increment My Creature Timers & Auto-Attack
      setMyTeam((prevMy) => {
        const nextMy = prevMy.map((c) => {
          if (c.currentHp <= 0) return c;
          const spdBonus = Math.max(1, c.spd / 15);
          const nextTimer = c.attackTimer + 4 * spdBonus;

          if (nextTimer >= 100) {
            // Execute attack against opponent
            setOpponentTeam((prevOpp) => {
              const aliveOpponents = prevOpp
                .map((target, idx) => ({ target, idx }))
                .filter((item) => item.target.currentHp > 0);

              if (aliveOpponents.length > 0) {
                const targetObj = aliveOpponents[Math.floor(Math.random() * aliveOpponents.length)];
                const habEffect = getHabitatEffectiveness(c.habitat, targetObj.target.habitat);
                const rawDmg = Math.max(
                  15,
                  Math.floor((c.atk * 1.8 - targetObj.target.def * 0.7) * habEffect.multiplier)
                );
                const isCrit = Math.random() < 0.2;
                const finalDmg = isCrit ? Math.floor(rawDmg * 1.5) : rawDmg;

                soundManager.playHitDamage();
                addFloating(`-${finalDmg}`, '#38bdf8', true);
                logMessage(`💥 ${c.name} の攻撃！ 相手に ${finalDmg} ダメージ！`);

                // Send P2P Attack Event
                sendPeerData({
                  type: 'ATTACK',
                  attackerIdx: prevMy.indexOf(c),
                  targetIdx: targetObj.idx,
                  damage: finalDmg,
                  crit: isCrit,
                });

                const nextOpp = [...prevOpp];
                nextOpp[targetObj.idx].currentHp = Math.max(
                  0,
                  nextOpp[targetObj.idx].currentHp - finalDmg
                );
                return nextOpp;
              }
              return prevOpp;
            });

            return {
              ...c,
              attackTimer: 0,
              soulGauge: Math.min(100, c.soulGauge + 25),
            };
          }

          return { ...c, attackTimer: nextTimer };
        });

        return nextMy;
      });

      // 3. AI Opponent logic (only if practice mode)
      if (isPracticeMode) {
        setOpponentTeam((prevOpp) => {
          return prevOpp.map((enemy, idx) => {
            if (enemy.currentHp <= 0) return enemy;
            const spdBonus = Math.max(1, enemy.spd / 15);
            const nextTimer = enemy.attackTimer + 3.5 * spdBonus;

            if (nextTimer >= 100) {
              setMyTeam((prevMy) => {
                const aliveMy = prevMy
                  .map((t, myIdx) => ({ t, myIdx }))
                  .filter((item) => item.t.currentHp > 0);
                if (aliveMy.length > 0) {
                  const targetObj = aliveMy[Math.floor(Math.random() * aliveMy.length)];
                  const rawDmg = Math.max(
                    12,
                    Math.floor(enemy.atk * 1.6 - targetObj.t.def * 0.6)
                  );
                  soundManager.playHitDamage();
                  addFloating(`-${rawDmg}`, '#ef4444', false);
                  logMessage(`💢 ${enemy.name} の反撃！ 味方が ${rawDmg} 被弾！`);

                  const nextMy = [...prevMy];
                  nextMy[targetObj.myIdx].currentHp = Math.max(
                    0,
                    nextMy[targetObj.myIdx].currentHp - rawDmg
                  );
                  return nextMy;
                }
                return prevMy;
              });
              return { ...enemy, attackTimer: 0 };
            }
            return { ...enemy, attackTimer: nextTimer };
          });
        });
      }
    }, 180);

    return () => {
      if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
    };
  }, [step, isPracticeMode, battleWinner]);

  // Execute Player Soultimate
  const handleTriggerSoultimate = (creatureIdx: number) => {
    const creature = myTeam[creatureIdx];
    if (!creature || creature.soulGauge < 100 || creature.currentHp <= 0) return;

    soundManager.playSoultimate();
    confetti({ particleCount: 60, spread: 60 });
    const dmg = Math.floor(creature.skillPower * 2.2 + creature.atk * 1.5);

    setMyTeam((prev) => {
      const next = [...prev];
      next[creatureIdx].soulGauge = 0;
      return next;
    });

    setOpponentTeam((prevOpp) => {
      return prevOpp.map((opp) => ({
        ...opp,
        currentHp: Math.max(0, opp.currentHp - Math.floor(dmg / 2)),
      }));
    });

    addFloating(`👑 ${creature.skillName}! -${dmg}`, '#facc15', true);
    logMessage(`⚡ ${creature.name} の必殺奥義【${creature.skillName}】発動！全体大打撃！`);

    sendPeerData({
      type: 'SOULTIMATE',
      skillName: creature.skillName,
      skillPower: creature.skillPower,
      damage: dmg,
    });
  };

  const handleSendEmote = (emote: string) => {
    setActiveEmote({ text: emote, isOpponent: false });
    soundManager.playClick();
    sendPeerData({ type: 'EMOTE', emote });
    setTimeout(() => setActiveEmote(null), 2500);
  };

  const handleCopyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    soundManager.playClick();
    setTimeout(() => setCopied(false), 2000);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
      if (connRef.current) connRef.current.close();
      if (peerRef.current) peerRef.current.destroy();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/85 backdrop-blur-md select-none overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-sky-500/40 rounded-3xl p-5 text-white shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-500/20 rounded-xl border border-sky-400/40 text-sky-400">
              <Wifi className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-teal-300 to-indigo-300">
                P2P リアルタイム通信対戦
              </h2>
              <p className="text-xs text-slate-400">WebRTCダイレクト対戦 ＆ 練習バトル</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-slate-800 hover:bg-slate-700 rounded-full text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ---------------- STEP: LOBBY ---------------- */}
        {step === 'lobby' && (
          <div className="space-y-4">
            <div className="p-4 bg-gradient-to-br from-sky-950/60 to-slate-900 border border-sky-500/30 rounded-2xl text-center space-y-2">
              <span className="text-3xl">🌐</span>
              <h3 className="font-extrabold text-sm text-sky-300">
                友達と直接つながる P2P リアルタイム対戦！
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                部屋を作成して「合言葉（ルームID）」をシェアするか、相手のルームIDを入力して即時バトルを開始できます！
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Host Option */}
              <button
                onClick={handleCreateRoom}
                className="p-4 bg-gradient-to-br from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 rounded-2xl font-black text-sm flex flex-col items-center justify-center gap-2 shadow-lg shadow-sky-900/40 active:scale-95 transition"
              >
                <Users className="w-6 h-6 text-sky-200" />
                <span>部屋を作成する (ホスト)</span>
                <span className="text-[10px] text-sky-200 font-normal">
                  合言葉を発行して相手を待つ
                </span>
              </button>

              {/* Join Option Form */}
              <div className="p-3 bg-slate-800/80 border border-slate-700 rounded-2xl flex flex-col justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-slate-300 block mb-1">
                    部屋に参加する (ゲスト)
                  </span>
                  <input
                    type="text"
                    placeholder="合言葉を入力 (例: ROYA-1234)"
                    value={inputRoomId}
                    onChange={(e) => setInputRoomId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 uppercase tracking-wider focus:outline-none focus:border-sky-400"
                  />
                </div>
                <button
                  onClick={handleJoinRoom}
                  disabled={!inputRoomId.trim()}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-xl text-xs font-black transition active:scale-95 shadow-md shadow-emerald-950"
                >
                  合言葉で入室
                </button>
              </div>
            </div>

            {/* Practice / AI simulation mode */}
            <div className="p-3 bg-slate-800/50 border border-amber-500/30 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                  🟡 パックマン＆ゴースト AI練習戦
                </span>
                <span className="text-[10px] text-slate-400 block">
                  一人でも即座にP2P通信バトルシステムを体験可能
                </span>
              </div>
              <button
                onClick={handleStartPractice}
                className="px-3 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 rounded-xl text-xs font-black text-slate-950 transition active:scale-95"
              >
                練習開始
              </button>
            </div>
          </div>
        )}

        {/* ---------------- STEP: HOSTING / JOINING WAITING ---------------- */}
        {(step === 'hosting' || step === 'joining') && (
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-sky-500/20 border-2 border-sky-400/60 rounded-full flex items-center justify-center animate-spin">
              <RotateCw className="w-8 h-8 text-sky-400" />
            </div>

            {step === 'hosting' ? (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-300">あなたのルーム合言葉</h3>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-950 border border-sky-400 rounded-2xl">
                  <span className="text-lg font-black tracking-widest text-sky-300">{roomId}</span>
                  <button
                    onClick={handleCopyRoomId}
                    className="p-1.5 bg-sky-600 hover:bg-sky-500 rounded-lg text-white transition active:scale-90"
                    title="合言葉をコピー"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                {copied && <p className="text-xs text-emerald-400 font-bold">合言葉をコピーしました！</p>}
                <p className="text-xs text-slate-400">
                  対戦相手にこの合言葉を伝えて「合言葉で入室」してもらってください
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-300">ルーム [{inputRoomId}] に接続中</h3>
                <p className="text-xs text-slate-400">{connectionStatus}</p>
              </div>
            )}

            <button
              onClick={() => setStep('lobby')}
              className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs text-slate-300 transition"
            >
              キャンセルして戻る
            </button>
          </div>
        )}

        {/* ---------------- STEP: READY ROOM ---------------- */}
        {step === 'ready_room' && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-800/80 border border-slate-700 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-bold text-emerald-300">P2Pダイレクト接続完了！</span>
              </div>
              <span className="text-slate-400 font-mono">対戦相手: {opponentName}</span>
            </div>

            {/* Team preview */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-300">あなたの出撃チーム (先頭3体)</span>
              <div className="grid grid-cols-3 gap-2">
                {myTeam.map((c, i) => (
                  <div
                    key={c.instanceId || i}
                    className="p-2 bg-slate-950 border border-slate-700 rounded-xl text-center space-y-1"
                  >
                    <CreatureAvatar svgType={c.svgType} element={c.element} size={44} />
                    <p className="text-[11px] font-extrabold truncate text-slate-200">{c.name}</p>
                    <span className="text-[10px] text-sky-400 font-mono">Lv.{c.level}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ready statuses */}
            <div className="p-3 bg-slate-950/60 rounded-xl flex items-center justify-around text-xs">
              <div className="text-center">
                <span className="text-slate-400 block text-[10px]">あなた</span>
                <span className={`font-black ${isReady ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {isReady ? '✅ 準備完了' : '⏳ 待機中'}
                </span>
              </div>
              <Swords className="w-6 h-6 text-slate-500" />
              <div className="text-center">
                <span className="text-slate-400 block text-[10px]">相手</span>
                <span
                  className={`font-black ${opponentReady ? 'text-emerald-400' : 'text-slate-500'}`}
                >
                  {opponentReady ? '✅ 準備完了' : '⏳ 準備中...'}
                </span>
              </div>
            </div>

            <button
              onClick={handleToggleReady}
              className={`w-full py-3 rounded-2xl font-black text-sm transition active:scale-95 shadow-lg ${
                isReady
                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/40'
              }`}
            >
              {isReady ? '準備完了を取り消す' : '準備完了！バトルへ進む'}
            </button>
          </div>
        )}

        {/* ---------------- STEP: BATTLE ---------------- */}
        {step === 'battle' && (
          <div className="space-y-3">
            {/* Opponent Arena */}
            <div className="p-3 bg-red-950/30 border border-red-500/30 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-xs text-red-300 font-bold">
                <span className="flex items-center gap-1">
                  <Swords className="w-3.5 h-3.5" /> {opponentName}
                </span>
                <span className="text-[10px] text-slate-400">P2P GUEST/HOST</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {opponentTeam.map((c, i) => {
                  const hpPct = Math.max(0, (c.currentHp / c.maxHp) * 100);
                  const isFainted = c.currentHp <= 0;
                  return (
                    <div
                      key={c.instanceId || i}
                      className={`p-2 bg-slate-950/80 border rounded-xl text-center space-y-1 transition ${
                        isFainted ? 'opacity-40 grayscale border-slate-800' : 'border-red-900/60'
                      }`}
                    >
                      <CreatureAvatar svgType={c.svgType} element={c.element} size={40} />
                      <p className="text-[10px] font-bold truncate">{c.name}</p>
                      {/* HP Bar */}
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-red-500 h-full transition-all duration-300"
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-slate-400 font-mono">
                        {c.currentHp}/{c.maxHp}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Floating text display */}
            <div className="relative h-6 flex items-center justify-center">
              {floatingTexts.map((f) => (
                <div
                  key={f.id}
                  className="absolute text-sm font-black animate-bounce"
                  style={{ color: f.color }}
                >
                  {f.text}
                </div>
              ))}
              {activeEmote && (
                <div
                  className={`absolute px-3 py-1 bg-slate-900/90 border border-sky-400 rounded-full text-xs font-black animate-ping ${
                    activeEmote.isOpponent ? 'text-amber-300' : 'text-sky-300'
                  }`}
                >
                  {activeEmote.text}
                </div>
              )}
            </div>

            {/* Player Arena */}
            <div className="p-3 bg-sky-950/30 border border-sky-500/30 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-xs text-sky-300 font-bold">
                <span>あなたのチーム</span>
                <span className="text-[10px] text-slate-400">タップで必殺技発動！</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {myTeam.map((c, i) => {
                  const hpPct = Math.max(0, (c.currentHp / c.maxHp) * 100);
                  const isFainted = c.currentHp <= 0;
                  const canSoul = c.soulGauge >= 100 && !isFainted;

                  return (
                    <div
                      key={c.instanceId || i}
                      className={`p-2 bg-slate-950/80 border rounded-xl text-center space-y-1 transition ${
                        isFainted
                          ? 'opacity-40 grayscale border-slate-800'
                          : canSoul
                          ? 'border-amber-400 ring-2 ring-amber-400/50 shadow-md shadow-amber-900/40'
                          : 'border-sky-900/60'
                      }`}
                    >
                      <CreatureAvatar
                        svgType={c.svgType}
                        element={c.element}
                        size={40}
                        isAnimated={canSoul}
                      />
                      <p className="text-[10px] font-bold truncate">{c.name}</p>

                      {/* HP Bar */}
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full transition-all duration-300"
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>

                      {/* Attack timer */}
                      <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                        <div
                          className="bg-sky-400 h-full"
                          style={{ width: `${c.attackTimer}%` }}
                        />
                      </div>

                      {/* Soultimate Button */}
                      <button
                        onClick={() => handleTriggerSoultimate(i)}
                        disabled={!canSoul}
                        className={`w-full py-1 rounded text-[9px] font-black transition ${
                          canSoul
                            ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 animate-pulse active:scale-95'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {canSoul ? '👑 奥義発動' : `${Math.floor(c.soulGauge)}%`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Emote Bar */}
            <div className="flex items-center justify-around p-1.5 bg-slate-950 border border-slate-800 rounded-xl">
              {['よろしく！', '負けないぞ！', 'すげえ！', '🔥', '🟡', '👑'].map((e) => (
                <button
                  key={e}
                  onClick={() => handleSendEmote(e)}
                  className="px-2 py-1 hover:bg-slate-800 rounded-lg text-xs transition active:scale-90"
                >
                  {e}
                </button>
              ))}
            </div>

            {/* Mini battle log */}
            <div className="h-14 bg-slate-950/80 border border-slate-800 rounded-xl p-2 overflow-y-auto text-[10px] text-slate-400 font-mono space-y-0.5">
              {battleLog.map((log, idx) => (
                <p key={idx}>{log}</p>
              ))}
            </div>
          </div>
        )}

        {/* ---------------- STEP: RESULT ---------------- */}
        {step === 'result' && (
          <div className="py-6 text-center space-y-4">
            <div className="text-5xl">{battleWinner === 'me' ? '👑' : '💀'}</div>
            <h3
              className={`text-2xl font-black ${
                battleWinner === 'me' ? 'text-amber-300' : 'text-red-400'
              }`}
            >
              {battleWinner === 'me' ? 'VICTORY！あなたの勝利！' : 'DEFEAT... 敗北'}
            </h3>

            {battleWinner === 'me' && (
              <div className="p-3 bg-amber-950/40 border border-amber-500/40 rounded-2xl inline-block space-y-1">
                <span className="text-xs font-bold text-amber-200">対戦勝利ボーナス獲得！</span>
                <div className="flex items-center justify-center gap-3 text-xs font-mono font-bold">
                  <span className="text-amber-400">💰 +25,000 コイン</span>
                  <span className="text-cyan-300">💎 +1,500 真珠</span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  sendPeerData({ type: 'REMATCH_REQ' });
                  setStep('ready_room');
                  setIsReady(false);
                  setOpponentReady(false);
                  setBattleWinner(null);
                }}
                className="px-5 py-2.5 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 rounded-2xl text-xs font-black transition active:scale-95"
              >
                再戦をリクエスト
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-2xl text-xs font-bold text-slate-300 transition"
              >
                ロビーを閉じる
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
