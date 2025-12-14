import * as Tone from 'tone';

// Instrument presets for the keyboard
const instrumentPresets = {
    piano: {
        oscillator: { type: 'triangle' },
        envelope: {
            attack: 0.005,
            decay: 0.1,
            sustain: 0.3,
            release: 1
        }
    },
    synth: {
        oscillator: { type: 'sawtooth' },
        envelope: {
            attack: 0.01,
            decay: 0.2,
            sustain: 0.5,
            release: 0.5
        },
        filterEnvelope: {
            attack: 0.01,
            decay: 0.3,
            sustain: 0.5,
            release: 0.5,
            baseFrequency: 200,
            octaves: 4
        }
    },
    bass: {
        oscillator: { type: 'square' },
        envelope: {
            attack: 0.01,
            decay: 0.3,
            sustain: 0.4,
            release: 0.8
        },
        filterEnvelope: {
            attack: 0.05,
            decay: 0.2,
            sustain: 0.3,
            release: 0.5,
            baseFrequency: 100,
            octaves: 2
        }
    },
    strings: {
        oscillator: { type: 'sine' },
        envelope: {
            attack: 0.3,
            decay: 0.1,
            sustain: 0.8,
            release: 1.5
        }
    }
};

class Synth {
    constructor(masterOutput) {
        this.masterOutput = masterOutput;
        this.currentPreset = 'piano';
        this.synth = null;
        this.activeNotes = new Set();
        this.createSynth();
    }

    createSynth() {
        if (this.synth) {
            this.synth.dispose();
        }

        const preset = instrumentPresets[this.currentPreset];

        if (this.currentPreset === 'synth' || this.currentPreset === 'bass') {
            this.synth = new Tone.MonoSynth(preset);
        } else {
            this.synth = new Tone.PolySynth(Tone.Synth, {
                maxPolyphony: 8,
                ...preset
            });
        }

        if (this.masterOutput) {
            this.synth.connect(this.masterOutput);
        } else {
            this.synth.toDestination();
        }
    }

    setPreset(presetName) {
        if (instrumentPresets[presetName]) {
            this.currentPreset = presetName;
            this.createSynth();
        }
    }

    noteOn(note, velocity = 0.7) {
        if (!this.synth) return;

        this.activeNotes.add(note);

        const now = Tone.now();
        if (this.currentPreset === 'synth' || this.currentPreset === 'bass') {
            // Mono synth - legato behavior
            this.synth.triggerAttack(note, now, velocity);
        } else {
            this.synth.triggerAttack(note, now, velocity);
        }
    }

    noteOff(note) {
        if (!this.synth) return;

        this.activeNotes.delete(note);

        const now = Tone.now();
        if (this.currentPreset === 'synth' || this.currentPreset === 'bass') {
            // Only release if no notes are held
            if (this.activeNotes.size === 0) {
                this.synth.triggerRelease(now);
            }
        } else {
            this.synth.triggerRelease(note, now);
        }
    }

    allNotesOff() {
        if (!this.synth) return;
        this.activeNotes.clear();
        this.synth.releaseAll();
    }

    dispose() {
        if (this.synth) {
            this.synth.dispose();
            this.synth = null;
        }
    }
}

export default Synth;
export { instrumentPresets };
