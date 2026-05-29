/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  VolumeX, 
  Music, 
  Heart, 
  Disc, 
  Radio, 
  Layers, 
  ChevronRight, 
  ChevronLeft,
  Share2,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CircularDoublyLinkedList, Node } from "./listStructure";
import { songDataset, Song } from "./songs";

export default function App() {
  // 1. Initialize the Circular Doubly Linked List once
  const songList = useMemo(() => {
    const list = new CircularDoublyLinkedList<Song>();
    songDataset.forEach((song) => list.append(song));
    return list;
  }, []);

  // 2. React state initialized with references from the Circular Doubly Linked List
  const [currentNode, setCurrentNode] = useState<Node<Song> | null>(() => songList.head);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  // Ref for native HTML5 audio element
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Auto-play or Pause source connection
  useEffect(() => {
    if (!audioRef.current || !currentNode) return;

    // Source selection
    const targetSrc = currentNode.value.audioUrl;
    const currentSrc = audioRef.current.src;

    // Only update src if it differs (to avoid audio stutter/reset)
    if (!currentSrc.includes(targetSrc)) {
      audioRef.current.src = targetSrc;
      audioRef.current.load();
    }

    // Playback control state linkage
    if (isPlaying) {
      audioRef.current.play().catch((err) => {
        console.warn("Playback interrupted or blocked by browser standard precautions:", err);
        setIsPlaying(false);
      });
    } else {
      audioRef.current.pause();
    }
  }, [currentNode, isPlaying]);

  // Adjust volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Get active flattened node array for playlist view
  const songNodes = useMemo(() => {
    return songList.toNodeArray();
  }, [songList]);

  // Audio handlers
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleAudioEnded = () => {
    // Under the CDLL rules, next always exists in a circular fashion!
    if (currentNode && currentNode.next) {
      setCurrentNode(currentNode.next);
      setIsPlaying(true);
    }
  };

  // Skip handlers leveraging the CDLL's native node connections
  const handleNext = () => {
    if (currentNode && currentNode.next) {
      setCurrentNode(currentNode.next);
      setIsPlaying(true);
    }
  };

  const handlePrev = () => {
    if (currentNode && currentNode.prev) {
      setCurrentNode(currentNode.prev);
      setIsPlaying(true);
    }
  };

  const selectNode = (node: Node<Song>) => {
    setCurrentNode(node);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setCurrentTime(value);
    if (audioRef.current) {
      audioRef.current.currentTime = value;
    }
  };

  const toggleFavorite = (id: string) => {
    setFavorites(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Helper to format time into minutes & seconds
  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Safely grab current song details
  const currentSong = currentNode?.value;

  return (
    <div id="app-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-500/30 selection:text-blue-200">
      
      {/* Audio element hosting */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleAudioEnded}
      />

      {/* Decorative Top subtle gradient mesh */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[350px] bg-gradient-to-br from-blue-600/10 to-indigo-600/0 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-20 right-10 w-[300px] h-[300px] bg-gradient-to-tr from-cyan-600/5 to-blue-200/0 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Navbar Header Bar */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Radio className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              LoopStream
            </h1>
            <p className="text-[10px] text-blue-400/80 font-mono tracking-wider uppercase">Circular Double Linked List Player</p>
          </div>
        </div>

        {/* CDLL Quick Insight Badge */}
        <div className="hidden sm:flex items-center gap-2 bg-slate-900/60 border border-slate-800/80 rounded-full py-1 px-3 text-xs text-slate-400 font-mono">
          <Layers className="w-3.5 h-3.5 text-blue-400" />
          <span>Estructura Activa:</span>
          <span className="text-blue-400 font-semibold">Lista Circular Doblemente Enlazada</span>
        </div>
      </header>

      {/* Main Column Layout Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: PLAYLIST VIEW (col-span-12 on small, col-span-5 on desktop) */}
        <div id="playlist-sidebar" className="lg:col-span-5 flex flex-col gap-6 w-full">
          <div className="bg-slate-900/40 border border-slate-900 rounded-3xl p-6 backdrop-blur-sm shadow-xl flex flex-col h-full min-h-[450px]">
            
            {/* Header section of Playlist */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Music className="w-5 h-5 text-blue-400" />
                <h2 className="font-bold text-lg text-slate-200">Colección de Temas</h2>
              </div>
              <span className="text-xs bg-slate-800/80 border border-slate-700/50 text-slate-300 font-mono px-2.5 py-0.5 rounded-full">
                {songNodes.length} Canciones
              </span>
            </div>

            {/* Teaching Explanation of Circular CDLL */}
            <div className="bg-blue-950/15 border border-blue-900/30 rounded-2xl p-4 mb-5 text-xs text-slate-400 leading-relaxed flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-slate-300 mb-1">Ciclado Infinito Activado</p>
                Las canciones están enlazadas por punteros nativos de memoria <code className="text-blue-400 font-mono font-medium">next</code> y <code className="text-blue-400 font-mono font-medium">prev</code>. Al llegar a la última, avanzas a la primera de forma nativa.
              </div>
            </div>

            {/* List of song items */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 max-h-[350px] lg:max-h-[420px]">
              {songNodes.map((node) => {
                const song = node.value;
                const isCurrent = currentNode?.value.id === song.id;
                
                // Identify list position dynamically relative to actual CDLL current pointer
                let relativeIndicator = "";
                let relationColor = "text-slate-500 border-slate-800/50 bg-slate-900/30";
                
                if (isCurrent) {
                  relativeIndicator = "Sonando";
                  relationColor = "text-blue-400 border-blue-500/20 bg-blue-500/10";
                } else if (currentNode && node === currentNode.next) {
                  relativeIndicator = "Siguiente";
                  relationColor = "text-emerald-400 border-emerald-500/20 bg-emerald-500/5";
                } else if (currentNode && node === currentNode.prev) {
                  relativeIndicator = "Anterior";
                  relationColor = "text-indigo-400 border-indigo-500/20 bg-indigo-500/5";
                }

                return (
                  <motion.button
                    key={song.id}
                    onClick={() => selectNode(node)}
                    whileHover={{ x: 4, backgroundColor: "rgba(30, 41, 59, 0.4)" }}
                    transition={{ duration: 0.15 }}
                    className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden group ${
                      isCurrent 
                        ? "bg-slate-900/80 border-blue-500/40 shadow-md shadow-blue-500/5" 
                        : "bg-slate-900/25 border-slate-900/60 hover:border-slate-800/80"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 z-10">
                      {/* Album Thumb container */}
                      <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 bg-slate-800">
                        <img 
                          src={song.coverUrl} 
                          alt={song.title} 
                          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${isCurrent && isPlaying ? "animate-pulse" : ""}`}
                          referrerPolicy="no-referrer"
                        />
                        {isCurrent && (
                          <div className="absolute inset-0 bg-blue-950/60 flex items-center justify-center">
                            {isPlaying ? (
                              <div className="flex items-end gap-0.5 h-4 w-4">
                                <span className="w-0.5 h-2 bg-blue-400 rounded-full animate-[bounce_1s_infinite_100ms]" />
                                <span className="w-0.5 h-4 bg-blue-400 rounded-full animate-[bounce_1s_infinite_300ms]" />
                                <span className="w-0.5 h-3 bg-blue-400 rounded-full animate-[bounce_1s_infinite_500ms]" />
                              </div>
                            ) : (
                              <Play className="w-4 h-4 text-blue-400 fill-blue-400" />
                            )}
                          </div>
                        )}
                      </div>

                      {/* Song Title & artist */}
                      <div>
                        <h4 className={`text-sm font-semibold truncate max-w-[150px] sm:max-w-[200px] ${isCurrent ? "text-blue-400" : "text-slate-200"}`}>
                          {song.title}
                        </h4>
                        <p className="text-xs text-slate-400 truncate max-w-[140px] sm:max-w-[180px]">
                          {song.artist}
                        </p>
                      </div>
                    </div>

                    {/* Metadata & CDLL relation tag */}
                    <div className="flex flex-col items-end gap-1.5 z-10 font-mono">
                      <span className="text-[10px] text-slate-500 font-medium">{song.duration}</span>
                      {relativeIndicator && (
                        <span className={`text-[9px] uppercase tracking-wider font-semibold border px-1.5 py-0.5 rounded-md ${relationColor}`}>
                          {relativeIndicator}
                        </span>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: MAIN INTERACTIVE MUSIC PLAYER DECK (col-span-12 on small, col-span-7 on desktop) */}
        <div id="player-deck" className="lg:col-span-7 flex flex-col gap-6 w-full">
          {currentSong && (
            <div className="bg-slate-900/40 border border-slate-900 rounded-3xl p-6 sm:p-8 backdrop-blur-sm shadow-2xl relative overflow-hidden flex flex-col">
              
              {/* Backglow linked to active song to give high production aesthetics */}
              <div 
                className="absolute inset-0 opacity-10 blur-3xl pointer-events-none transition-all duration-1000 -z-10" 
                style={{
                  backgroundImage: `radial-gradient(ellipse at center, ${currentSong.id === "1" ? "#3b82f6" : currentSong.id === "2" ? "#818cf8" : currentSong.id === "3" ? "#06b6d4" : "#ec4899"} 0%, transparent 70%)`
                }}
              />

              {/* Player Top utilities */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs tracking-widest text-blue-400 uppercase font-mono bg-blue-500/5 px-3 py-1 rounded-full border border-blue-500/10">
                  REPRODUCIENDO AHORA
                </span>
                <div className="flex items-center gap-1.5 text-slate-400">
                  <button 
                    onClick={() => toggleFavorite(currentSong.id)}
                    className="p-2 hover:bg-slate-800/80 rounded-xl transition-all cursor-pointer text-slate-300 hover:text-rose-500"
                  >
                    <Heart className={`w-4 h-4 transition-all ${favorites[currentSong.id] ? "fill-rose-500 text-rose-500 scale-110" : ""}`} />
                  </button>
                  <button className="p-2 hover:bg-slate-800/80 rounded-xl transition-all cursor-pointer text-slate-300 hover:text-slate-100">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Center Song Cover Art & metadata Section */}
              <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                
                {/* Vinyl Rotate Cover art container */}
                <div className="relative group shrink-0 w-44 h-44 sm:w-52 sm:h-52 select-none">
                  {/* Outer glowing ring */}
                  <div className="absolute -inset-1.5 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-full opacity-60 blur-md group-hover:opacity-80 transition-all duration-500" />
                  
                  {/* Rotating Vinyl Core */}
                  <motion.div 
                    animate={isPlaying ? { rotate: 360 } : {}}
                    transition={{ repeat: Infinity, ease: "linear", duration: 18 }}
                    className="w-full h-full rounded-full overflow-hidden bg-slate-950 border-4 border-slate-900 flex items-center justify-center relative shadow-2xl"
                  >
                    <img 
                      src={currentSong.coverUrl} 
                      alt={currentSong.title} 
                      className="w-full h-full object-cover rounded-full"
                      style={{ transform: 'scale(1.02)' }}
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Retro Center Record Spindle labels */}
                    <div className="absolute w-12 h-12 rounded-full bg-slate-950 border-2 border-slate-900 flex items-center justify-center">
                      <div className="w-3.5 h-3.5 rounded-full bg-blue-500 shadow-inner" />
                    </div>
                  </motion.div>

                  {/* Vinyl Needle Arm Visual Overlay */}
                  <div className={`absolute -top-4 -right-1.5 w-16 h-20 origin-top-left transition-transform duration-700 pointer-events-none hidden sm:block ${isPlaying ? "rotate-[12deg]" : "rotate-0"}`}>
                    <svg className="w-full h-full text-slate-400 drop-shadow-lg" viewBox="0 0 100 120" fill="none">
                      <path d="M10 10 C 20 10, 40 40, 50 60 L 52 82 M52 82 L42 96" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
                      <circle cx="10" cy="10" r="8" fill="#475569" stroke="#1e293b" strokeWidth="2"/>
                      <rect x="36" y="94" width="12" height="16" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1"/>
                    </svg>
                  </div>
                </div>

                {/* Track titles, albums, details info panel */}
                <div className="flex-1 text-center md:text-left space-y-3.5">
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight leading-none mb-1.5 hover:text-blue-400 transition-colors">
                      {currentSong.title}
                    </h3>
                    <p className="text-base text-blue-400 font-medium">
                      {currentSong.artist}
                    </p>
                  </div>

                  <div className="space-y-1 bg-slate-900/55 rounded-2xl p-4 border border-slate-900/80">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-mono">Álbum</span>
                      <span className="text-slate-300 font-medium text-right">{currentSong.album}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs pt-1.5 border-t border-slate-800/40">
                      <span className="text-slate-500 font-mono">Nodo Linked List</span>
                      <span className="text-slate-400 font-mono font-medium text-right text-[10px]">
                        ID #{currentSong.id} ({formatTime(duration)})
                      </span>
                    </div>
                  </div>

                  {/* Reactive Small wave frequency visualizer */}
                  <div className="flex items-center justify-center md:justify-start gap-1 h-6">
                    {Array.from({ length: 16 }).map((_, i) => {
                      const heights = [10, 24, 14, 20, 8, 22, 16, 12, 18, 9, 23, 15, 7, 21, 13, 11];
                      const computedHeight = heights[i % heights.length];
                      return (
                        <div 
                          key={i} 
                          className="w-1 bg-blue-500/80 rounded-full transition-all duration-300"
                          style={{
                            height: isPlaying ? `${Math.floor(Math.random() * computedHeight) + 4}px` : '4px',
                            opacity: isPlaying ? 0.9 : 0.3
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Progress Seek bar & digital numbers */}
              <div className="space-y-2 mb-8">
                <div className="relative">
                  {/* Slider Element */}
                  <input
                    type="range"
                    min="0"
                    max={duration || 100}
                    value={currentTime}
                    onChange={handleProgressChange}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400 transition-colors outline-none focus:ring-1 focus:ring-blue-500"
                    style={{
                      background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(currentTime / (duration || 1)) * 100}%, #1e293b ${(currentTime / (duration || 1)) * 100}%, #1e293b 100%)`
                    }}
                  />
                </div>

                {/* Left & Right running times */}
                <div className="flex justify-between items-center font-mono text-[11px] text-slate-400">
                  <span className="bg-slate-900 px-2 py-0.5 rounded-md border border-slate-800/50">
                    {formatTime(currentTime)}
                  </span>
                  <span className="bg-slate-900 px-2 py-0.5 rounded-md border border-slate-800/50">
                    {formatTime(duration)}
                  </span>
                </div>
              </div>

              {/* Core Deck controls Row */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-2 border-t border-slate-900/80">
                
                {/* Controls Back/Play/Next */}
                <div className="flex items-center gap-5 justify-center">
                  <button 
                    onClick={handlePrev}
                    className="p-3 bg-slate-900/60 hover:bg-slate-800/70 text-slate-300 hover:text-slate-100 rounded-2xl border border-slate-800/50 hover:border-slate-700/50 active:scale-95 transition-all text-xs flex items-center justify-center cursor-pointer"
                    title="Anterior (CDLL Prev)"
                  >
                    <SkipBack className="w-5 h-5" />
                  </button>

                  <button 
                    onClick={togglePlay}
                    className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 hover:scale-105 active:scale-95 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-500/25 cursor-pointer hover:shadow-blue-500/45 transition-all outline-none"
                    title={isPlaying ? "Pausa" : "Reproducir"}
                  >
                    {isPlaying ? (
                      <Pause className="w-7 h-7 fill-white text-white" />
                    ) : (
                      <Play className="w-7 h-7 fill-white text-white translate-x-0.5" />
                    )}
                  </button>

                  <button 
                    onClick={handleNext}
                    className="p-3 bg-slate-900/60 hover:bg-slate-800/70 text-slate-300 hover:text-slate-100 rounded-2xl border border-slate-800/50 hover:border-slate-700/50 active:scale-95 transition-all text-xs flex items-center justify-center cursor-pointer"
                    title="Siguiente (CDLL Next)"
                  >
                    <SkipForward className="w-5 h-5" />
                  </button>
                </div>

                {/* Sub Volume widget */}
                <div className="flex items-center gap-3 w-full sm:w-auto min-w-[140px] bg-slate-900/30 px-4 py-2 rounded-2xl border border-slate-900/60">
                  <button 
                    onClick={toggleMute}
                    className="text-slate-400 hover:text-blue-400 transition-colors"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-4 h-4 text-rose-500" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-blue-400" />
                    )}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      setVolume(parseFloat(e.target.value));
                      setIsMuted(false);
                    }}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400 outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* VISUAL DIAGRAM OF CURRENT CDLL LINKED NODE RELATIONSHIP */}
          {currentNode && (
            <div className="bg-slate-900/45 border border-slate-900 rounded-3xl p-6 backdrop-blur-sm shadow-xl flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-4">
                <Disc className="w-4 h-4 text-blue-500" />
                <h3 className="text-xs font-semibold tracking-wider text-slate-300 uppercase font-mono">Mapa de Punteros CDLL (Paso a Paso)</h3>
              </div>

              {/* Graphical Nodes list flow */}
              <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4 text-center">
                
                {/* Pointer Node: PREVIOUS */}
                <div 
                  onClick={() => selectNode(currentNode.prev!)}
                  className="bg-slate-950/70 hover:bg-slate-900 border border-slate-900 hover:border-slate-800 rounded-2xl p-3.5 cursor-pointer group transition-all"
                >
                  <div className="flex items-center justify-center gap-1 text-[10px] text-indigo-400/85 font-mono mb-1.5 uppercase font-semibold">
                    <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" /> 
                    Anterior (prev)
                  </div>
                  <div className="flex items-center gap-2">
                    <img 
                      src={currentNode.prev!.value.coverUrl} 
                      alt="" 
                      className="w-8 h-8 rounded-lg object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-left w-full overflow-hidden">
                      <p className="text-xs font-semibold truncate text-slate-300 group-hover:text-slate-100">{currentNode.prev!.value.title}</p>
                      <p className="text-[10px] text-slate-500 truncate">{currentNode.prev!.value.artist}</p>
                    </div>
                  </div>
                </div>

                {/* Connection Dots mapping */}
                <div className="bg-slate-950 border border-blue-500/30 rounded-2xl p-4 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-8 h-8 bg-blue-500/5 rounded-bl-full pointer-events-none" />
                  <span className="text-[10px] text-blue-400 font-mono block mb-1.5 uppercase font-semibold">Actual (head / current)</span>
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-xs font-bold text-slate-100 truncate max-w-[120px]">{currentSong.title}</span>
                  </div>
                  <div className="mt-1 flex justify-center gap-1.5 items-center">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping" />
                    <span className="text-[9px] text-slate-400 font-mono">ID: #{currentSong.id}</span>
                  </div>
                </div>

                {/* Pointer Node: NEXT */}
                <div 
                  onClick={() => selectNode(currentNode.next!)}
                  className="bg-slate-950/70 hover:bg-slate-900 border border-slate-900 hover:border-slate-800 rounded-2xl p-3.5 cursor-pointer group transition-all"
                >
                  <div className="flex items-center justify-center gap-1 text-[10px] text-emerald-400/85 font-mono mb-1.5 uppercase font-semibold">
                    Siguiente (next)
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <div className="flex items-center gap-2">
                    <img 
                      src={currentNode.next!.value.coverUrl} 
                      alt="" 
                      className="w-8 h-8 rounded-lg object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-left w-full overflow-hidden">
                      <p className="text-xs font-semibold truncate text-slate-300 group-hover:text-slate-100">{currentNode.next!.value.title}</p>
                      <p className="text-[10px] text-slate-500 truncate">{currentNode.next!.value.artist}</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

      </main>

      {/* Modern Compact Tech Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/40 p-5 mt-auto text-center text-xs text-slate-500 font-mono">
        <p>© 2026 LoopStream Player. Construido con React, TypeScript y Estructura CDLL Nativa.</p>
      </footer>
    </div>
  );
}
