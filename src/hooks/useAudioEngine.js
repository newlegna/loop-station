import { useState, useEffect, useCallback, useRef } from 'react';
import * as Tone from 'tone';
import { audioEngine } from '../audio/AudioEngine';
import Synth from '../audio/Synth';
import DrumMachine from '../audio/DrumMachine';
import Effects from '../audio/Effects';

export function useAudioEngine() {
    const [isInitialized, setIsInitialized] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [bpm, setBpmState] = useState(120);
    const [metronomeEnabled, setMetronomeEnabled] = useState(false);
    const [currentBeat, setCurrentBeat] = useState(1);
    const [progress, setProgress] = useState(0);

    const synthRef = useRef(null);
    const drumMachineRef = useRef(null);
    const effectsRef = useRef(null);
    const animationRef = useRef(null);

    const initialize = useCallback(async () => {
        if (isInitialized) return;

        try {
            await audioEngine.initialize();

            // Initialize effects
            effectsRef.current = new Effects();
            effectsRef.current.initialize();

            // Initialize synth with effects
            synthRef.current = new Synth(effectsRef.current.getInput());

            // Initialize drum machine with effects
            drumMachineRef.current = new DrumMachine(effectsRef.current.getInput());
            await drumMachineRef.current.initialize();

            setIsInitialized(true);
        } catch (error) {
            console.error('Failed to initialize audio engine:', error);
        }
    }, [isInitialized]);

    const play = useCallback(() => {
        if (!isInitialized) return;
        audioEngine.play();
        setIsPlaying(true);
    }, [isInitialized]);

    const stop = useCallback(() => {
        if (!isInitialized) return;
        audioEngine.stop();
        setIsPlaying(false);
        setCurrentBeat(1);
        setProgress(0);
    }, [isInitialized]);

    const setBpm = useCallback((newBpm) => {
        const actualBpm = audioEngine.setBpm(newBpm);
        setBpmState(actualBpm);
        return actualBpm;
    }, []);

    const toggleMetronome = useCallback(() => {
        const enabled = audioEngine.toggleMetronome();
        setMetronomeEnabled(enabled);
        return enabled;
    }, []);

    const getSynth = useCallback(() => synthRef.current, []);
    const getDrumMachine = useCallback(() => drumMachineRef.current, []);
    const getEffects = useCallback(() => effectsRef.current, []);

    // Update beat and progress while playing
    useEffect(() => {
        if (isPlaying) {
            const updateProgress = () => {
                setProgress(audioEngine.getProgress());
                setCurrentBeat(audioEngine.getCurrentBeat());
                animationRef.current = requestAnimationFrame(updateProgress);
            };
            animationRef.current = requestAnimationFrame(updateProgress);
        } else {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        }

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [isPlaying]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (synthRef.current) synthRef.current.dispose();
            if (drumMachineRef.current) drumMachineRef.current.dispose();
            if (effectsRef.current) effectsRef.current.dispose();
        };
    }, []);

    return {
        isInitialized,
        isPlaying,
        bpm,
        metronomeEnabled,
        currentBeat,
        progress,
        initialize,
        play,
        stop,
        setBpm,
        toggleMetronome,
        getSynth,
        getDrumMachine,
        getEffects
    };
}

export default useAudioEngine;
