import { useState, useEffect, useCallback } from 'react';
import { drumPadConfig } from '../audio/DrumMachine';

function DrumPad({ drumMachine, disabled }) {
    const [activePads, setActivePads] = useState(new Set());

    const handlePadTrigger = useCallback((padId) => {
        if (disabled || !drumMachine) return;

        drumMachine.trigger(padId);
        setActivePads(prev => new Set([...prev, padId]));

        // Remove active state after animation
        setTimeout(() => {
            setActivePads(prev => {
                const next = new Set(prev);
                next.delete(padId);
                return next;
            });
        }, 100);
    }, [disabled, drumMachine]);

    // Handle keyboard input
    useEffect(() => {
        if (disabled) return;

        const handleKeyDown = (e) => {
            if (e.repeat) return;
            const pad = drumPadConfig.find(p => p.key.toLowerCase() === e.key.toLowerCase());
            if (pad) {
                handlePadTrigger(pad.id);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [disabled, handlePadTrigger]);

    return (
        <div className="panel">
            <div className="panel-header">
                <h3 className="panel-title">Drum Pads</h3>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Keys: 1-4, Q-R, A-F, Z-V
                </span>
            </div>

            <div className="drum-pads">
                {drumPadConfig.map((pad) => (
                    <button
                        key={pad.id}
                        className={`drum-pad ${activePads.has(pad.id) ? 'active' : ''}`}
                        onMouseDown={() => handlePadTrigger(pad.id)}
                        onTouchStart={(e) => {
                            e.preventDefault();
                            handlePadTrigger(pad.id);
                        }}
                        disabled={disabled}
                    >
                        <span className="text-xs font-medium opacity-50">{pad.key}</span>
                        <span className="text-xs">{pad.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

export default DrumPad;
