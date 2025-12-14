import * as Tone from 'tone';

class AudioEngine {
    constructor() {
        this.isInitialized = false;
        this.isPlaying = false;
        this.bpm = 120;
        this.tracks = [];
        this.masterVolume = null;
        this.metronome = null;
        this.metronomeEnabled = false;
        this.loopLength = 4; // bars
        this.quantize = '8n'; // 8th notes
    }

    async initialize() {
        if (this.isInitialized) return;

        await Tone.start();

        // Set initial BPM
        Tone.getTransport().bpm.value = this.bpm;

        // Create master volume
        this.masterVolume = new Tone.Volume(0).toDestination();

        // Create metronome
        this.metronome = new Tone.MembraneSynth({
            pitchDecay: 0.008,
            octaves: 2,
            envelope: {
                attack: 0.001,
                decay: 0.3,
                sustain: 0,
                release: 0.1
            }
        }).connect(this.masterVolume);

        // Set up metronome loop
        this.metronomeLoop = new Tone.Loop((time) => {
            if (this.metronomeEnabled) {
                this.metronome.triggerAttackRelease('C2', '16n', time);
            }
        }, '4n');

        this.isInitialized = true;
        console.log('Audio engine initialized');
    }

    setBpm(bpm) {
        this.bpm = Math.max(40, Math.min(240, bpm));
        if (this.isInitialized) {
            Tone.getTransport().bpm.value = this.bpm;
        }
        return this.bpm;
    }

    getBpm() {
        return this.bpm;
    }

    setMasterVolume(db) {
        if (this.masterVolume) {
            this.masterVolume.volume.value = db;
        }
    }

    toggleMetronome() {
        this.metronomeEnabled = !this.metronomeEnabled;
        return this.metronomeEnabled;
    }

    setLoopLength(bars) {
        this.loopLength = bars;
        Tone.getTransport().loopEnd = `${bars}m`;
    }

    play() {
        if (!this.isInitialized) return;

        Tone.getTransport().loop = true;
        Tone.getTransport().loopStart = 0;
        Tone.getTransport().loopEnd = `${this.loopLength}m`;

        this.metronomeLoop.start(0);
        Tone.getTransport().start();
        this.isPlaying = true;
    }

    stop() {
        if (!this.isInitialized) return;

        Tone.getTransport().stop();
        Tone.getTransport().position = 0;
        this.metronomeLoop.stop();
        this.isPlaying = false;
    }

    pause() {
        if (!this.isInitialized) return;

        Tone.getTransport().pause();
        this.isPlaying = false;
    }

    getPosition() {
        return Tone.getTransport().position;
    }

    getProgress() {
        // Returns 0-1 progress through the loop
        return Tone.getTransport().progress;
    }

    // Get the current beat for visual feedback
    getCurrentBeat() {
        const position = Tone.getTransport().position;
        const parts = position.split(':');
        return parseInt(parts[1]) + 1; // 1-indexed beat
    }

    // Quantize time to grid
    quantizeTime(time) {
        return Tone.getTransport().nextSubdivision(this.quantize);
    }

    dispose() {
        if (this.masterVolume) this.masterVolume.dispose();
        if (this.metronome) this.metronome.dispose();
        if (this.metronomeLoop) this.metronomeLoop.dispose();
        this.isInitialized = false;
    }
}

// Singleton instance
export const audioEngine = new AudioEngine();
export default AudioEngine;
