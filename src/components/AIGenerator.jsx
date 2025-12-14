import { useState } from 'react';
import { Sparkles, Loader2, Music, Drum, Waves } from 'lucide-react';

const stylePresets = [
    { id: 'hiphop', label: 'Hip-Hop', icon: '🎤' },
    { id: 'lofi', label: 'Lo-Fi', icon: '☕' },
    { id: 'electronic', label: 'Electronic', icon: '⚡' },
    { id: 'rock', label: 'Rock', icon: '🎸' },
    { id: 'jazz', label: 'Jazz', icon: '🎷' },
    { id: 'ambient', label: 'Ambient', icon: '🌊' }
];

const durationOptions = [
    { bars: 2, label: '2 bars' },
    { bars: 4, label: '4 bars' },
    { bars: 8, label: '8 bars' }
];

const typeOptions = [
    { id: 'drums', label: 'Drums', icon: <Drum size={14} /> },
    { id: 'melody', label: 'Melody', icon: <Music size={14} /> },
    { id: 'full', label: 'Full Mix', icon: <Waves size={14} /> }
];

function AIGenerator({ onGenerate, isGenerating, disabled, bpm }) {
    const [prompt, setPrompt] = useState('');
    const [selectedStyle, setSelectedStyle] = useState('electronic');
    const [selectedDuration, setSelectedDuration] = useState(4);
    const [selectedType, setSelectedType] = useState('full');
    const [apiKey, setApiKey] = useState('');
    const [showApiInput, setShowApiInput] = useState(false);

    const buildPrompt = () => {
        const style = stylePresets.find(s => s.id === selectedStyle);
        const type = typeOptions.find(t => t.id === selectedType);

        let fullPrompt = prompt || `${style?.label || 'Electronic'} ${type?.label || 'music'}`;
        fullPrompt += `, ${bpm} bpm, ${selectedDuration} bars`;

        return fullPrompt;
    };

    const handleGenerate = () => {
        if (!apiKey) {
            setShowApiInput(true);
            return;
        }

        onGenerate({
            prompt: buildPrompt(),
            style: selectedStyle,
            type: selectedType,
            duration: selectedDuration,
            bpm,
            apiKey
        });
    };

    return (
        <div className="panel">
            <div className="panel-header">
                <h3 className="panel-title flex items-center gap-sm">
                    <Sparkles size={16} style={{ color: 'var(--accent-secondary)' }} />
                    AI Loop Generator
                </h3>
                <button
                    className="btn btn-ghost text-xs"
                    onClick={() => setShowApiInput(!showApiInput)}
                >
                    {apiKey ? '🔑 Key Set' : '⚙️ API Key'}
                </button>
            </div>

            {showApiInput && (
                <div style={{ marginBottom: 'var(--space-md)' }}>
                    <label className="text-xs" style={{ color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-xs)' }}>
                        Replicate API Key
                    </label>
                    <input
                        type="password"
                        className="input"
                        placeholder="r8_..."
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                    />
                    <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 'var(--space-xs)' }}>
                        Get your key at <a href="https://replicate.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-secondary)' }}>replicate.com</a>
                    </p>
                </div>
            )}

            <div className="ai-generator">
                {/* Loop Type Selection */}
                <div>
                    <label className="text-xs" style={{ color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-xs)' }}>
                        Loop Type
                    </label>
                    <div className="flex gap-sm">
                        {typeOptions.map((type) => (
                            <button
                                key={type.id}
                                className={`btn ${selectedType === type.id ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setSelectedType(type.id)}
                                style={{ flex: 1 }}
                            >
                                {type.icon}
                                <span>{type.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Prompt Input */}
                <div>
                    <label className="text-xs" style={{ color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-xs)' }}>
                        Describe your loop (optional)
                    </label>
                    <textarea
                        className="input textarea ai-prompt-input"
                        placeholder="e.g., Funky bassline with syncopated rhythm, dark and moody atmosphere..."
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                    />
                </div>

                {/* Style Presets */}
                <div>
                    <label className="text-xs" style={{ color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-xs)' }}>
                        Style
                    </label>
                    <div className="ai-presets">
                        {stylePresets.map((style) => (
                            <button
                                key={style.id}
                                className={`ai-preset ${selectedStyle === style.id ? 'active' : ''}`}
                                onClick={() => setSelectedStyle(style.id)}
                            >
                                {style.icon} {style.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Duration Selection */}
                <div>
                    <label className="text-xs" style={{ color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-xs)' }}>
                        Duration
                    </label>
                    <div className="flex gap-sm">
                        {durationOptions.map((opt) => (
                            <button
                                key={opt.bars}
                                className={`btn btn-icon-sm ${selectedDuration === opt.bars ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setSelectedDuration(opt.bars)}
                                style={{ flex: 1 }}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Generate Button */}
                <button
                    className="btn btn-primary ai-generate-btn"
                    onClick={handleGenerate}
                    disabled={disabled || isGenerating}
                >
                    {isGenerating ? (
                        <>
                            <Loader2 size={18} className="animate-pulse" style={{ animation: 'spin 1s linear infinite' }} />
                            Generating...
                        </>
                    ) : (
                        <>
                            <Sparkles size={18} />
                            Generate Loop
                        </>
                    )}
                </button>

                {/* Preview of final prompt */}
                <div
                    className="text-xs"
                    style={{
                        color: 'var(--text-muted)',
                        padding: 'var(--space-sm)',
                        background: 'var(--bg-tertiary)',
                        borderRadius: 'var(--radius-sm)',
                        fontFamily: 'var(--font-mono)'
                    }}
                >
                    "{buildPrompt()}"
                </div>
            </div>
        </div>
    );
}

export default AIGenerator;
