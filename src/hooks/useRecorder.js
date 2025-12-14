import { useState, useCallback, useRef, useEffect } from 'react';
import * as Tone from 'tone';

export function useRecorder() {
    const [isRecording, setIsRecording] = useState(false);
    const [recordingDuration, setRecordingDuration] = useState(0);
    const [audioLevel, setAudioLevel] = useState(0);
    const [hasPermission, setHasPermission] = useState(false);
    const [devices, setDevices] = useState([]);
    const [selectedDevice, setSelectedDevice] = useState('');

    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const streamRef = useRef(null);
    const analyzerRef = useRef(null);
    const meterRef = useRef(null);
    const durationIntervalRef = useRef(null);
    const animationFrameRef = useRef(null);

    // Get available audio input devices
    const getDevices = useCallback(async () => {
        try {
            const mediaDevices = await navigator.mediaDevices.enumerateDevices();
            const audioInputs = mediaDevices.filter(device => device.kind === 'audioinput');
            setDevices(audioInputs);
            if (audioInputs.length > 0 && !selectedDevice) {
                setSelectedDevice(audioInputs[0].deviceId);
            }
        } catch (error) {
            console.error('Failed to get devices:', error);
        }
    }, [selectedDevice]);

    // Request microphone permission
    const requestPermission = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());
            setHasPermission(true);
            await getDevices();
            return true;
        } catch (error) {
            console.error('Microphone permission denied:', error);
            setHasPermission(false);
            return false;
        }
    }, [getDevices]);

    // Start recording
    const startRecording = useCallback(async () => {
        if (isRecording) return;

        try {
            const constraints = {
                audio: selectedDevice ? { deviceId: { exact: selectedDevice } } : true
            };

            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            streamRef.current = stream;

            // Create analyzer for level metering
            const audioContext = new AudioContext();
            const source = audioContext.createMediaStreamSource(stream);
            analyzerRef.current = audioContext.createAnalyser();
            analyzerRef.current.fftSize = 256;
            source.connect(analyzerRef.current);

            // Set up media recorder
            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'audio/webm'
            });

            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.start(100); // Collect data every 100ms
            setIsRecording(true);
            setRecordingDuration(0);

            // Start duration timer
            durationIntervalRef.current = setInterval(() => {
                setRecordingDuration(prev => prev + 0.1);
            }, 100);

            // Start level metering
            const updateLevel = () => {
                if (analyzerRef.current) {
                    const dataArray = new Uint8Array(analyzerRef.current.frequencyBinCount);
                    analyzerRef.current.getByteFrequencyData(dataArray);
                    const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
                    setAudioLevel(average / 255);
                }
                animationFrameRef.current = requestAnimationFrame(updateLevel);
            };
            animationFrameRef.current = requestAnimationFrame(updateLevel);

        } catch (error) {
            console.error('Failed to start recording:', error);
        }
    }, [isRecording, selectedDevice]);

    // Stop recording and return the audio buffer
    const stopRecording = useCallback(() => {
        return new Promise((resolve) => {
            if (!mediaRecorderRef.current || !isRecording) {
                resolve(null);
                return;
            }

            // Stop level metering
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
            setAudioLevel(0);

            // Stop duration timer
            if (durationIntervalRef.current) {
                clearInterval(durationIntervalRef.current);
            }

            mediaRecorderRef.current.onstop = async () => {
                // Stop all tracks
                if (streamRef.current) {
                    streamRef.current.getTracks().forEach(track => track.stop());
                }

                // Create audio blob
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });

                // Convert to audio buffer for Tone.js
                try {
                    const arrayBuffer = await audioBlob.arrayBuffer();
                    const audioContext = new AudioContext();
                    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

                    // Convert to Tone.js buffer
                    const toneBuffer = new Tone.ToneAudioBuffer(audioBuffer);

                    setIsRecording(false);
                    resolve(toneBuffer);
                } catch (error) {
                    console.error('Failed to decode audio:', error);
                    setIsRecording(false);
                    resolve(null);
                }
            };

            mediaRecorderRef.current.stop();
        });
    }, [isRecording]);

    // Cancel recording
    const cancelRecording = useCallback(() => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }
        if (durationIntervalRef.current) {
            clearInterval(durationIntervalRef.current);
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
        }
        setIsRecording(false);
        setRecordingDuration(0);
        setAudioLevel(0);
    }, [isRecording]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            cancelRecording();
        };
    }, [cancelRecording]);

    return {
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
    };
}

export default useRecorder;
