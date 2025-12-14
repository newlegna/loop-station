import { useState } from 'react';
import { Mic, MicOff, Circle, Square } from 'lucide-react';

function MicRecorder({
    recorder,
    onRecordingComplete,
    disabled
}) {
    const {
        isRecording,
        recordingDuration,
        audioLevel,
        hasPermission,
        devices,
        selectedDevice,
        setSelectedDevice,
        requestPermission,
        startRecording,
        stopRecording,
        cancelRecording
    } = recorder;

    const [recordingName, setRecordingName] = useState('');

    const handleStartRecording = async () => {
        if (!hasPermission) {
            const granted = await requestPermission();
            if (!granted) return;
        }
        await startRecording();
    };

    const handleStopRecording = async () => {
        const audioBuffer = await stopRecording();
        if (audioBuffer) {
            onRecordingComplete(audioBuffer, recordingName || `Recording ${Date.now()}`);
            setRecordingName('');
        }
    };

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        const ms = Math.floor((seconds % 1) * 10);
        return `${mins}:${secs.toString().padStart(2, '0')}.${ms}`;
    };

    return (
        <div className="panel">
            <div className="panel-header">
                <h3 className="panel-title flex items-center gap-sm">
                    <Mic size={16} style={{ color: isRecording ? 'var(--accent-danger)' : 'var(--text-secondary)' }} />
                    Microphone
                </h3>
                {!hasPermission && (
                    <button
                        className="btn btn-ghost text-xs"
                        onClick={requestPermission}
                    >
                        Grant Access
                    </button>
                )}
            </div>

            <div className="flex flex-col gap-md">
                {/* Device Selection */}
                {hasPermission && devices.length > 1 && (
                    <select
                        className="input"
                        value={selectedDevice}
                        onChange={(e) => setSelectedDevice(e.target.value)}
                        disabled={isRecording}
                    >
                        {devices.map((device) => (
                            <option key={device.deviceId} value={device.deviceId}>
                                {device.label || `Microphone ${device.deviceId.slice(0, 8)}`}
                            </option>
                        ))}
                    </select>
                )}

                {/* Recording Name */}
                <input
                    type="text"
                    className="input"
                    placeholder="Recording name (optional)"
                    value={recordingName}
                    onChange={(e) => setRecordingName(e.target.value)}
                    disabled={isRecording}
                />

                {/* Level Meter */}
                <div
                    style={{
                        height: '24px',
                        background: 'var(--bg-tertiary)',
                        borderRadius: 'var(--radius-sm)',
                        overflow: 'hidden',
                        position: 'relative'
                    }}
                >
                    <div
                        style={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            height: '100%',
                            width: `${audioLevel * 100}%`,
                            background: audioLevel > 0.8
                                ? 'var(--accent-danger)'
                                : audioLevel > 0.6
                                    ? 'var(--accent-warning)'
                                    : 'var(--accent-success)',
                            transition: 'width 0.05s ease, background 0.1s ease'
                        }}
                    />
                    {isRecording && (
                        <div
                            className="flex items-center justify-center h-full"
                            style={{ position: 'relative', zIndex: 1 }}
                        >
                            <span className="mono text-sm" style={{ color: 'white', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                                {formatDuration(recordingDuration)}
                            </span>
                        </div>
                    )}
                </div>

                {/* Record Button */}
                <button
                    className={`btn ${isRecording ? 'btn-record recording' : 'btn-record'}`}
                    onClick={isRecording ? handleStopRecording : handleStartRecording}
                    disabled={disabled}
                    style={{ padding: 'var(--space-md)', fontSize: '1rem' }}
                >
                    {isRecording ? (
                        <>
                            <Square size={18} fill="currentColor" />
                            Stop Recording
                        </>
                    ) : (
                        <>
                            <Circle size={18} fill="currentColor" />
                            Start Recording
                        </>
                    )}
                </button>

                {isRecording && (
                    <button
                        className="btn btn-ghost"
                        onClick={cancelRecording}
                    >
                        Cancel
                    </button>
                )}
            </div>
        </div>
    );
}

export default MicRecorder;
