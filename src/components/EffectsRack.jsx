import { useState } from 'react';
import { Power } from 'lucide-react';

const effectsConfig = [
    { id: 'reverb', label: 'Reverb', color: 'var(--accent-primary)' },
    { id: 'delay', label: 'Delay', color: 'var(--accent-secondary)' },
    { id: 'filter', label: 'Filter', color: 'var(--accent-tertiary)' },
    { id: 'distortion', label: 'Distort', color: 'var(--accent-warning)' }
];

const presets = [
    { id: 'clean', label: 'Clean' },
    { id: 'ambient', label: 'Ambient' },
    { id: 'lofi', label: 'Lo-Fi' },
    { id: 'space', label: 'Space' }
];

function Knob({ value, onChange, min = 0, max = 100, color }) {
    const [isDragging, setIsDragging] = useState(false);

    const handleMouseDown = (e) => {
        setIsDragging(true);
        const startY = e.clientY;
        const startValue = value;

        const handleMouseMove = (e) => {
            const delta = (startY - e.clientY) / 100;
            const newValue = Math.max(min, Math.min(max, startValue + delta * (max - min)));
            onChange(newValue);
        };

        const handleMouseUp = () => {
            setIsDragging(false);
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    const rotation = ((value - min) / (max - min)) * 270 - 135;

    return (
        <div
            className={`effect-knob ${isDragging ? 'active' : ''}`}
            onMouseDown={handleMouseDown}
            style={{
                borderColor: value > 0 ? color : 'var(--border-medium)',
                cursor: 'grab'
            }}
        >
            <div
                style={{
                    position: 'absolute',
                    top: '4px',
                    left: '50%',
                    transform: `translateX(-50%) rotate(${rotation}deg)`,
                    transformOrigin: 'bottom center',
                    width: '3px',
                    height: '12px',
                    background: color,
                    borderRadius: 'var(--radius-full)'
                }}
            />
        </div>
    );
}

function EffectsRack({ effects, disabled }) {
    const [activeEffects, setActiveEffects] = useState({
        reverb: 0,
        delay: 0,
        filter: 100,
        distortion: 0
    });
    const [selectedPreset, setSelectedPreset] = useState('clean');

    const handleEffectChange = (effectId, value) => {
        setActiveEffects(prev => ({ ...prev, [effectId]: value }));

        if (effects) {
            switch (effectId) {
                case 'reverb':
                    effects.setReverbWet(value / 100);
                    break;
                case 'delay':
                    effects.setDelayWet(value / 100);
                    break;
                case 'filter':
                    effects.setFilterFrequency(value * 200); // 0-20000 Hz
                    break;
                case 'distortion':
                    effects.setDistortionAmount(value / 100);
                    break;
            }
        }
    };

    const handlePresetChange = (presetId) => {
        setSelectedPreset(presetId);
        if (effects) {
            effects.applyPreset(presetId);

            // Update UI state based on preset
            switch (presetId) {
                case 'clean':
                    setActiveEffects({ reverb: 0, delay: 0, filter: 100, distortion: 0 });
                    break;
                case 'ambient':
                    setActiveEffects({ reverb: 50, delay: 30, filter: 40, distortion: 0 });
                    break;
                case 'lofi':
                    setActiveEffects({ reverb: 20, delay: 15, filter: 15, distortion: 10 });
                    break;
                case 'space':
                    setActiveEffects({ reverb: 70, delay: 50, filter: 60, distortion: 0 });
                    break;
            }
        }
    };

    return (
        <div className="panel">
            <div className="panel-header">
                <h3 className="panel-title">Effects</h3>
                <div className="flex gap-xs">
                    {presets.map((preset) => (
                        <button
                            key={preset.id}
                            className={`ai-preset ${selectedPreset === preset.id ? 'active' : ''}`}
                            onClick={() => handlePresetChange(preset.id)}
                            disabled={disabled}
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="effects-rack">
                {effectsConfig.map((effect) => (
                    <div
                        key={effect.id}
                        className={`effect-unit ${activeEffects[effect.id] > 0 ? 'active' : ''}`}
                    >
                        <Knob
                            value={activeEffects[effect.id]}
                            onChange={(val) => handleEffectChange(effect.id, val)}
                            color={effect.color}
                        />
                        <span className="effect-label">{effect.label}</span>
                        <span
                            className="text-xs mono"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            {Math.round(activeEffects[effect.id])}%
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default EffectsRack;
