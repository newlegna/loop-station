import * as Tone from 'tone';

class DrumMachine {
    constructor(masterOutput) {
        this.masterOutput = masterOutput;
        this.players = {};
        this.sampler = null;
        this.initialized = false;

        // Define drum sounds using synthesis instead of samples
        this.sounds = {
            kick: null,
            snare: null,
            hihat: null,
            openhat: null,
            clap: null,
            tom1: null,
            tom2: null,
            tom3: null,
            rim: null,
            crash: null,
            ride: null,
            perc1: null,
            perc2: null,
            shaker: null,
            cowbell: null,
            clave: null
        };
    }

    async initialize() {
        if (this.initialized) return;

        // Create synthesized drum sounds
        this.sounds.kick = new Tone.MembraneSynth({
            pitchDecay: 0.05,
            octaves: 6,
            oscillator: { type: 'sine' },
            envelope: {
                attack: 0.001,
                decay: 0.4,
                sustain: 0.01,
                release: 0.4,
                attackCurve: 'exponential'
            }
        });

        this.sounds.snare = new Tone.NoiseSynth({
            noise: { type: 'white' },
            envelope: {
                attack: 0.001,
                decay: 0.2,
                sustain: 0,
                release: 0.2
            }
        });

        this.sounds.hihat = new Tone.MetalSynth({
            frequency: 200,
            envelope: {
                attack: 0.001,
                decay: 0.05,
                release: 0.01
            },
            harmonicity: 5.1,
            modulationIndex: 32,
            resonance: 4000,
            octaves: 1.5
        });

        this.sounds.openhat = new Tone.MetalSynth({
            frequency: 200,
            envelope: {
                attack: 0.001,
                decay: 0.3,
                release: 0.1
            },
            harmonicity: 5.1,
            modulationIndex: 32,
            resonance: 4000,
            octaves: 1.5
        });

        this.sounds.clap = new Tone.NoiseSynth({
            noise: { type: 'pink' },
            envelope: {
                attack: 0.005,
                decay: 0.15,
                sustain: 0,
                release: 0.1
            }
        });

        this.sounds.tom1 = new Tone.MembraneSynth({
            pitchDecay: 0.05,
            octaves: 4,
            envelope: {
                attack: 0.001,
                decay: 0.3,
                sustain: 0,
                release: 0.3
            }
        });

        this.sounds.tom2 = new Tone.MembraneSynth({
            pitchDecay: 0.05,
            octaves: 4,
            envelope: {
                attack: 0.001,
                decay: 0.3,
                sustain: 0,
                release: 0.3
            }
        });

        this.sounds.tom3 = new Tone.MembraneSynth({
            pitchDecay: 0.05,
            octaves: 4,
            envelope: {
                attack: 0.001,
                decay: 0.3,
                sustain: 0,
                release: 0.3
            }
        });

        this.sounds.rim = new Tone.MembraneSynth({
            pitchDecay: 0.008,
            octaves: 2,
            envelope: {
                attack: 0.001,
                decay: 0.05,
                sustain: 0,
                release: 0.1
            }
        });

        this.sounds.crash = new Tone.MetalSynth({
            frequency: 300,
            envelope: {
                attack: 0.001,
                decay: 0.8,
                release: 0.3
            },
            harmonicity: 5.1,
            modulationIndex: 40,
            resonance: 6000,
            octaves: 1.5
        });

        this.sounds.ride = new Tone.MetalSynth({
            frequency: 400,
            envelope: {
                attack: 0.001,
                decay: 0.5,
                release: 0.2
            },
            harmonicity: 6,
            modulationIndex: 25,
            resonance: 5000,
            octaves: 1.2
        });

        this.sounds.cowbell = new Tone.MetalSynth({
            frequency: 560,
            envelope: {
                attack: 0.001,
                decay: 0.4,
                release: 0.1
            },
            harmonicity: 1.5,
            modulationIndex: 20,
            resonance: 800,
            octaves: 0.5
        });

        this.sounds.clave = new Tone.MembraneSynth({
            pitchDecay: 0.001,
            octaves: 0.5,
            envelope: {
                attack: 0.001,
                decay: 0.03,
                sustain: 0,
                release: 0.05
            }
        });

        // Simple synth for shaker and perc
        this.sounds.shaker = new Tone.NoiseSynth({
            noise: { type: 'white' },
            envelope: {
                attack: 0.001,
                decay: 0.03,
                sustain: 0,
                release: 0.02
            }
        });

        this.sounds.perc1 = new Tone.MembraneSynth({
            pitchDecay: 0.02,
            octaves: 3,
            envelope: {
                attack: 0.001,
                decay: 0.15,
                sustain: 0,
                release: 0.1
            }
        });

        this.sounds.perc2 = new Tone.MembraneSynth({
            pitchDecay: 0.02,
            octaves: 2,
            envelope: {
                attack: 0.001,
                decay: 0.1,
                sustain: 0,
                release: 0.1
            }
        });

        // Connect all sounds to output
        const output = this.masterOutput || Tone.getDestination();
        Object.values(this.sounds).forEach(synth => {
            if (synth) synth.connect(output);
        });

        this.initialized = true;
    }

    trigger(soundName, velocity = 0.7) {
        if (!this.initialized || !this.sounds[soundName]) return;

        const sound = this.sounds[soundName];
        const time = Tone.now();

        switch (soundName) {
            case 'kick':
                sound.triggerAttackRelease('C1', '8n', time, velocity);
                break;
            case 'snare':
            case 'clap':
            case 'shaker':
                sound.triggerAttackRelease('8n', time, velocity);
                break;
            case 'hihat':
            case 'openhat':
            case 'crash':
            case 'ride':
            case 'cowbell':
                sound.triggerAttackRelease('16n', time, velocity);
                break;
            case 'tom1':
                sound.triggerAttackRelease('G2', '8n', time, velocity);
                break;
            case 'tom2':
                sound.triggerAttackRelease('D2', '8n', time, velocity);
                break;
            case 'tom3':
                sound.triggerAttackRelease('A1', '8n', time, velocity);
                break;
            case 'rim':
                sound.triggerAttackRelease('E4', '32n', time, velocity);
                break;
            case 'clave':
                sound.triggerAttackRelease('G5', '32n', time, velocity);
                break;
            case 'perc1':
                sound.triggerAttackRelease('F3', '16n', time, velocity);
                break;
            case 'perc2':
                sound.triggerAttackRelease('C4', '16n', time, velocity);
                break;
            default:
                break;
        }
    }

    dispose() {
        Object.values(this.sounds).forEach(synth => {
            if (synth) synth.dispose();
        });
        this.initialized = false;
    }
}

export default DrumMachine;

// Drum pad configuration for UI
export const drumPadConfig = [
    { id: 'kick', label: 'Kick', key: '1' },
    { id: 'snare', label: 'Snare', key: '2' },
    { id: 'hihat', label: 'Hi-Hat', key: '3' },
    { id: 'openhat', label: 'Open', key: '4' },
    { id: 'clap', label: 'Clap', key: 'Q' },
    { id: 'rim', label: 'Rim', key: 'W' },
    { id: 'tom1', label: 'Tom Hi', key: 'E' },
    { id: 'tom2', label: 'Tom Mid', key: 'R' },
    { id: 'crash', label: 'Crash', key: 'A' },
    { id: 'ride', label: 'Ride', key: 'S' },
    { id: 'tom3', label: 'Tom Lo', key: 'D' },
    { id: 'cowbell', label: 'Cowbell', key: 'F' },
    { id: 'shaker', label: 'Shaker', key: 'Z' },
    { id: 'clave', label: 'Clave', key: 'X' },
    { id: 'perc1', label: 'Perc 1', key: 'C' },
    { id: 'perc2', label: 'Perc 2', key: 'V' }
];
