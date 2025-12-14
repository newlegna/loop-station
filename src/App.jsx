import { useState, useCallback } from 'react';
import { Disc3, Zap, Github } from 'lucide-react';
import Transport from './components/Transport';
import TrackList from './components/TrackList';
import Keyboard from './components/Keyboard';
import DrumPad from './components/DrumPad';
import AIGenerator from './components/AIGenerator';
import EffectsRack from './components/EffectsRack';
import MicRecorder from './components/MicRecorder';
import useAudioEngine from './hooks/useAudioEngine';
import useTracks from './hooks/useTracks';
import useRecorder from './hooks/useRecorder';
import { generateLoop, loadAudioFromUrl, generateDemoLoop } from './services/aiService';
import * as Tone from 'tone';

function App() {
    const [isGenerating, setIsGenerating] = useState(false);
    const [showInitOverlay, setShowInitOverlay] = useState(true);

    const audioEngine = useAudioEngine();
    const tracks = useTracks();
    const recorder = useRecorder();

    const handleInit = async () => {
        await audioEngine.initialize();
        setShowInitOverlay(false);
    };

    const handlePlay = useCallback(() => {
        audioEngine.play();
        tracks.playAllTracks();
    }, [audioEngine, tracks]);

    const handleStop = useCallback(() => {
        audioEngine.stop();
        tracks.stopAllTracks();
    }, [audioEngine, tracks]);

    const handleRecord = useCallback(async () => {
        if (recorder.isRecording) {
            const audioBuffer = await recorder.stopRecording();
            if (audioBuffer) {
                tracks.addTrack(audioBuffer, `Recording ${tracks.tracks.length + 1}`, 'recording');
            }
        } else {
            if (!recorder.hasPermission) {
                await recorder.requestPermission();
            }
            await recorder.startRecording();
        }
    }, [recorder, tracks]);

    const handleRecordingComplete = useCallback((audioBuffer, name) => {
        tracks.addTrack(audioBuffer, name, 'recording');
    }, [tracks]);

    const handleAIGenerate = useCallback(async (params) => {
        setIsGenerating(true);
        try {
            if (params.apiKey) {
                // Use real AI generation
                const result = await generateLoop(params);
                const audioBuffer = await loadAudioFromUrl(result.url);
                const toneBuffer = new Tone.ToneAudioBuffer(audioBuffer);
                tracks.addTrack(toneBuffer, `AI: ${params.style}`, 'ai');
            } else {
                // Demo mode - generate synthetic loop
                const audioBuffer = await generateDemoLoop(params.bpm, params.duration);
                const toneBuffer = new Tone.ToneAudioBuffer(audioBuffer);
                tracks.addTrack(toneBuffer, `Demo: ${params.style}`, 'ai');
            }
        } catch (error) {
            console.error('Failed to generate loop:', error);
            // Still generate demo loop on error
            try {
                const audioBuffer = await generateDemoLoop(params.bpm, params.duration);
                const toneBuffer = new Tone.ToneAudioBuffer(audioBuffer);
                tracks.addTrack(toneBuffer, `Demo Beat`, 'ai');
            } catch (e) {
                console.error('Demo generation also failed:', e);
            }
        } finally {
            setIsGenerating(false);
        }
    }, [tracks]);

    return (
        <div className="app">
            {/* Init Overlay - required by Web Audio API */}
            {showInitOverlay && (
                <div
                    className="init-overlay"
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'var(--bg-primary)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 'var(--space-xl)',
                        zIndex: 1000
                    }}
                >
                    <div
                        className="animate-glow"
                        style={{
                            width: '120px',
                            height: '120px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--gradient-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <Disc3 size={60} style={{ color: 'white' }} />
                    </div>

                    <div className="text-center">
                        <h1 style={{
                            fontSize: '3rem',
                            fontWeight: 800,
                            background: 'var(--gradient-primary)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text'
                        }}>
                            Loop Station
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-sm)' }}>
                            Create music with AI-powered loops and live recording
                        </p>
                    </div>

                    <button
                        className="btn btn-primary"
                        onClick={handleInit}
                        style={{
                            padding: 'var(--space-md) var(--space-xl)',
                            fontSize: '1.125rem',
                            marginTop: 'var(--space-lg)'
                        }}
                    >
                        <Zap size={20} />
                        Start Creating
                    </button>

                    <p className="text-xs" style={{ color: 'var(--text-muted)', maxWidth: '300px', textAlign: 'center' }}>
                        Click to enable audio. Your browser requires user interaction before playing sounds.
                    </p>
                </div>
            )}

            {/* Header */}
            <header
                style={{
                    padding: 'var(--space-md) var(--space-lg)',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}
            >
                <div className="flex items-center gap-md">
                    <div
                        style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--gradient-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <Disc3 size={24} style={{ color: 'white' }} />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Loop Station</h1>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>AI-Powered Music Creation</p>
                    </div>
                </div>

                <Transport
                    isPlaying={audioEngine.isPlaying}
                    isRecording={recorder.isRecording}
                    bpm={audioEngine.bpm}
                    currentBeat={audioEngine.currentBeat}
                    metronomeEnabled={audioEngine.metronomeEnabled}
                    onPlay={handlePlay}
                    onStop={handleStop}
                    onRecord={handleRecord}
                    onBpmChange={audioEngine.setBpm}
                    onMetronomeToggle={audioEngine.toggleMetronome}
                    disabled={!audioEngine.isInitialized}
                />

                <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost btn-icon"
                >
                    <Github size={20} />
                </a>
            </header>

            {/* Main Content */}
            <main
                style={{
                    flex: 1,
                    display: 'grid',
                    gridTemplateColumns: '1fr 340px',
                    gap: 'var(--space-lg)',
                    padding: 'var(--space-lg)',
                    overflow: 'hidden'
                }}
            >
                {/* Left Column - Tracks & Instruments */}
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 'var(--space-lg)',
                        overflow: 'hidden'
                    }}
                >
                    {/* Track List */}
                    <TrackList
                        tracks={tracks.tracks}
                        onVolumeChange={tracks.setTrackVolume}
                        onMuteToggle={tracks.toggleMute}
                        onSoloToggle={tracks.toggleSolo}
                        onDelete={tracks.removeTrack}
                    />

                    {/* Instruments Row */}
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: 'var(--space-lg)'
                        }}
                    >
                        <Keyboard
                            synth={audioEngine.getSynth()}
                            disabled={!audioEngine.isInitialized}
                        />
                        <DrumPad
                            drumMachine={audioEngine.getDrumMachine()}
                            disabled={!audioEngine.isInitialized}
                        />
                    </div>

                    {/* Effects */}
                    <EffectsRack
                        effects={audioEngine.getEffects()}
                        disabled={!audioEngine.isInitialized}
                    />
                </div>

                {/* Right Column - AI & Recording */}
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 'var(--space-lg)',
                        overflow: 'auto'
                    }}
                >
                    <AIGenerator
                        onGenerate={handleAIGenerate}
                        isGenerating={isGenerating}
                        disabled={!audioEngine.isInitialized}
                        bpm={audioEngine.bpm}
                    />

                    <MicRecorder
                        recorder={recorder}
                        onRecordingComplete={handleRecordingComplete}
                        disabled={!audioEngine.isInitialized}
                    />
                </div>
            </main>

            {/* Footer */}
            <footer
                style={{
                    padding: 'var(--space-sm) var(--space-lg)',
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 'var(--space-md)'
                }}
            >
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Built with Web Audio API, Tone.js, and ❤️
                </span>
            </footer>
        </div>
    );
}

export default App;
