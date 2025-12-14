import { useState, useEffect, useCallback } from 'react';

// Note configuration for the keyboard
const notes = [
    { note: 'C', black: false },
    { note: 'C#', black: true },
    { note: 'D', black: false },
    { note: 'D#', black: true },
    { note: 'E', black: false },
    { note: 'F', black: false },
    { note: 'F#', black: true },
    { note: 'G', black: false },
    { note: 'G#', black: true },
    { note: 'A', black: false },
    { note: 'A#', black: true },
    { note: 'B', black: false }
];

// Computer keyboard mapping (2 octaves)
const keyMap = {
    // Lower octave (C3)
    'a': 'C3', 'w': 'C#3', 's': 'D3', 'e': 'D#3', 'd': 'E3',
    'f': 'F3', 't': 'F#3', 'g': 'G3', 'y': 'G#3', 'h': 'A3',
    'u': 'A#3', 'j': 'B3',
    // Upper octave (C4)
    'k': 'C4', 'o': 'C#4', 'l': 'D4', 'p': 'D#4', ';': 'E4',
    "'": 'F4'
};

const instruments = [
    { id: 'piano', name: 'Piano', icon: '🎹' },
    { id: 'synth', name: 'Synth', icon: '🎛️' },
    { id: 'bass', name: 'Bass', icon: '🎸' },
    { id: 'strings', name: 'Strings', icon: '🎻' }
];

function Keyboard({ synth, disabled }) {
    const [activeNotes, setActiveNotes] = useState(new Set());
    const [selectedInstrument, setSelectedInstrument] = useState('piano');
    const [octave, setOctave] = useState(3);

    // Handle instrument change
    useEffect(() => {
        if (synth) {
            synth.setPreset(selectedInstrument);
        }
    }, [synth, selectedInstrument]);

    // Get all keys for display (2 octaves)
    const getKeyboardKeys = () => {
        const keys = [];
        for (let oct = octave; oct <= octave + 1; oct++) {
            notes.forEach((note, idx) => {
                keys.push({
                    ...note,
                    fullNote: `${note.note}${oct}`,
                    octave: oct,
                    position: (oct - octave) * 12 + idx
                });
            });
        }
        return keys;
    };

    const handleNoteOn = useCallback((note) => {
        if (disabled || !synth) return;
        synth.noteOn(note);
        setActiveNotes(prev => new Set([...prev, note]));
    }, [disabled, synth]);

    const handleNoteOff = useCallback((note) => {
        if (!synth) return;
        synth.noteOff(note);
        setActiveNotes(prev => {
            const next = new Set(prev);
            next.delete(note);
            return next;
        });
    }, [synth]);

    // Handle keyboard input
    useEffect(() => {
        if (disabled) return;

        const handleKeyDown = (e) => {
            if (e.repeat) return;
            const note = keyMap[e.key.toLowerCase()];
            if (note && !activeNotes.has(note)) {
                handleNoteOn(note);
            }
        };

        const handleKeyUp = (e) => {
            const note = keyMap[e.key.toLowerCase()];
            if (note) {
                handleNoteOff(note);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [disabled, activeNotes, handleNoteOn, handleNoteOff]);

    const keys = getKeyboardKeys();
    const whiteKeys = keys.filter(k => !k.black);
    const blackKeys = keys.filter(k => k.black);

    // Calculate black key positions
    const blackKeyOffsets = {
        'C#': 0.7,
        'D#': 1.8,
        'F#': 3.7,
        'G#': 4.8,
        'A#': 5.9
    };

    return (
        <div className="panel">
            <div className="panel-header">
                <h3 className="panel-title">Keyboard</h3>
                <div className="flex items-center gap-sm">
                    {instruments.map((inst) => (
                        <button
                            key={inst.id}
                            className={`ai-preset ${selectedInstrument === inst.id ? 'active' : ''}`}
                            onClick={() => setSelectedInstrument(inst.id)}
                            title={inst.name}
                        >
                            {inst.icon} {inst.name}
                        </button>
                    ))}
                </div>
            </div>

            <div className="keyboard">
                {/* White keys */}
                {whiteKeys.map((key, idx) => (
                    <div
                        key={key.fullNote}
                        className={`white-key ${activeNotes.has(key.fullNote) ? 'active' : ''}`}
                        onMouseDown={() => handleNoteOn(key.fullNote)}
                        onMouseUp={() => handleNoteOff(key.fullNote)}
                        onMouseLeave={() => handleNoteOff(key.fullNote)}
                        onTouchStart={(e) => {
                            e.preventDefault();
                            handleNoteOn(key.fullNote);
                        }}
                        onTouchEnd={() => handleNoteOff(key.fullNote)}
                    >
                        <span
                            style={{
                                position: 'absolute',
                                bottom: '8px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                fontSize: '0.625rem',
                                color: activeNotes.has(key.fullNote) ? 'white' : 'var(--text-muted)'
                            }}
                        >
                            {key.note}{key.octave}
                        </span>
                    </div>
                ))}

                {/* Black keys */}
                {blackKeys.map((key) => {
                    const octaveOffset = (key.octave - octave) * 7;
                    const noteOffset = blackKeyOffsets[key.note];
                    const leftPosition = ((octaveOffset + noteOffset) / 14) * 100;

                    return (
                        <div
                            key={key.fullNote}
                            className={`black-key ${activeNotes.has(key.fullNote) ? 'active' : ''}`}
                            style={{ left: `${leftPosition}%` }}
                            onMouseDown={() => handleNoteOn(key.fullNote)}
                            onMouseUp={() => handleNoteOff(key.fullNote)}
                            onMouseLeave={() => handleNoteOff(key.fullNote)}
                            onTouchStart={(e) => {
                                e.preventDefault();
                                handleNoteOn(key.fullNote);
                            }}
                            onTouchEnd={() => handleNoteOff(key.fullNote)}
                        />
                    );
                })}
            </div>

            <div className="flex justify-between items-center" style={{ marginTop: 'var(--space-sm)' }}>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Use keyboard: A-J (lower), K-' (upper)
                </span>
                <div className="flex items-center gap-sm">
                    <button
                        className="btn btn-ghost btn-icon-sm"
                        onClick={() => setOctave(Math.max(1, octave - 1))}
                    >
                        -
                    </button>
                    <span className="text-sm mono">Oct {octave}</span>
                    <button
                        className="btn btn-ghost btn-icon-sm"
                        onClick={() => setOctave(Math.min(6, octave + 1))}
                    >
                        +
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Keyboard;
