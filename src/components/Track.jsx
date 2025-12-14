import { useRef, useEffect } from 'react';
import { Volume2, VolumeX, Headphones, Trash2, Mic, Sparkles, Music } from 'lucide-react';

function Track({
    track,
    onVolumeChange,
    onMuteToggle,
    onSoloToggle,
    onDelete
}) {
    const waveformRef = useRef(null);

    const getSourceIcon = () => {
        switch (track.source) {
            case 'ai':
                return <Sparkles size={14} />;
            case 'recording':
                return <Mic size={14} />;
            default:
                return <Music size={14} />;
        }
    };

    const getSourceLabel = () => {
        switch (track.source) {
            case 'ai':
                return 'AI Generated';
            case 'recording':
                return 'Recording';
            default:
                return 'Instrument';
        }
    };

    return (
        <div className={`track ${track.muted ? 'muted' : ''} ${track.solo ? 'active' : ''}`}>
            <div className="flex items-center gap-md">
                {/* Track Info */}
                <div className="flex flex-col gap-xs" style={{ minWidth: '120px' }}>
                    <div className="flex items-center gap-sm">
                        <span
                            className="flex items-center gap-xs text-xs"
                            style={{
                                color: track.source === 'ai' ? 'var(--accent-secondary)' : 'var(--text-muted)'
                            }}
                        >
                            {getSourceIcon()}
                        </span>
                        <span className="font-medium truncate" style={{ maxWidth: '100px' }}>
                            {track.name}
                        </span>
                    </div>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {track.duration ? `${track.duration.toFixed(1)}s` : '0.0s'}
                    </span>
                </div>

                {/* Waveform Display */}
                <div className="waveform-container" style={{ flex: 1, minWidth: '200px' }}>
                    <div ref={waveformRef} className="waveform-placeholder">
                        {/* Placeholder waveform visualization */}
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '2px',
                                height: '100%',
                                padding: '8px'
                            }}
                        >
                            {Array.from({ length: 50 }).map((_, i) => (
                                <div
                                    key={i}
                                    style={{
                                        flex: 1,
                                        height: `${20 + Math.random() * 60}%`,
                                        background: track.source === 'ai'
                                            ? 'var(--gradient-primary)'
                                            : 'var(--accent-primary)',
                                        borderRadius: '2px',
                                        opacity: track.muted ? 0.3 : 0.7
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Volume Control */}
                <div className="flex items-center gap-sm" style={{ width: '120px' }}>
                    <Volume2 size={14} style={{ color: 'var(--text-muted)' }} />
                    <input
                        type="range"
                        className="slider"
                        value={track.volume + 12}
                        onChange={(e) => onVolumeChange(track.id, parseInt(e.target.value) - 12)}
                        min={0}
                        max={24}
                        style={{ flex: 1 }}
                    />
                </div>

                {/* Track Controls */}
                <div className="flex items-center gap-xs">
                    <button
                        className={`btn btn-icon-sm ${track.muted ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => onMuteToggle(track.id)}
                        title="Mute"
                    >
                        {track.muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    </button>

                    <button
                        className={`btn btn-icon-sm ${track.solo ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => onSoloToggle(track.id)}
                        title="Solo"
                    >
                        <Headphones size={14} />
                    </button>

                    <button
                        className="btn btn-icon-sm btn-ghost"
                        onClick={() => onDelete(track.id)}
                        title="Delete Track"
                        style={{ color: 'var(--accent-danger)' }}
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Track;
