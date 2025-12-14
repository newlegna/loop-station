import { Play, Pause, Square, Circle, Volume2, Mic } from 'lucide-react';

function Transport({
    isPlaying,
    isRecording,
    bpm,
    currentBeat,
    metronomeEnabled,
    onPlay,
    onStop,
    onRecord,
    onBpmChange,
    onMetronomeToggle,
    disabled
}) {
    const handleBpmInput = (e) => {
        const value = parseInt(e.target.value, 10);
        if (!isNaN(value)) {
            onBpmChange(value);
        }
    };

    return (
        <div className="transport">
            {/* Transport Controls */}
            <div className="flex items-center gap-sm">
                <button
                    className={`transport-button ${isPlaying ? 'stop' : 'play'}`}
                    onClick={isPlaying ? onStop : onPlay}
                    disabled={disabled}
                    title={isPlaying ? 'Stop' : 'Play'}
                >
                    {isPlaying ? (
                        <Square size={20} fill="currentColor" />
                    ) : (
                        <Play size={20} fill="currentColor" />
                    )}
                </button>

                <button
                    className={`transport-button btn-record ${isRecording ? 'recording' : ''}`}
                    onClick={onRecord}
                    disabled={disabled}
                    title={isRecording ? 'Stop Recording' : 'Start Recording'}
                >
                    {isRecording ? (
                        <Square size={18} fill="currentColor" />
                    ) : (
                        <Circle size={18} fill="currentColor" />
                    )}
                </button>
            </div>

            {/* Beat Indicator */}
            <div className="flex items-center gap-xs">
                {[1, 2, 3, 4].map((beat) => (
                    <div
                        key={beat}
                        className="beat-indicator"
                        style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            background: currentBeat === beat && isPlaying
                                ? 'var(--accent-primary)'
                                : 'var(--bg-tertiary)',
                            border: '1px solid var(--border-medium)',
                            transition: 'all 0.1s ease',
                            boxShadow: currentBeat === beat && isPlaying
                                ? 'var(--shadow-glow)'
                                : 'none'
                        }}
                    />
                ))}
            </div>

            {/* BPM Control */}
            <div className="bpm-display">
                <input
                    type="number"
                    className="bpm-value"
                    value={bpm}
                    onChange={handleBpmInput}
                    min={40}
                    max={240}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        width: '60px',
                        textAlign: 'center',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '1.5rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)'
                    }}
                />
                <span className="bpm-label">BPM</span>
            </div>

            {/* Metronome Toggle */}
            <button
                className={`btn btn-icon ${metronomeEnabled ? 'btn-primary' : 'btn-ghost'}`}
                onClick={onMetronomeToggle}
                title="Toggle Metronome"
            >
                <Volume2 size={18} />
            </button>
        </div>
    );
}

export default Transport;
