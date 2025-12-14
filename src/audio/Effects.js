import * as Tone from 'tone';

class Effects {
    constructor(masterOutput) {
        this.masterOutput = masterOutput;
        this.effects = {};
        this.initialized = false;
    }

    initialize() {
        if (this.initialized) return;

        // Create effects chain
        this.effects.reverb = new Tone.Reverb({
            decay: 2.5,
            wet: 0
        });

        this.effects.delay = new Tone.FeedbackDelay({
            delayTime: '8n',
            feedback: 0.3,
            wet: 0
        });

        this.effects.filter = new Tone.Filter({
            frequency: 5000,
            type: 'lowpass',
            rolloff: -12
        });

        this.effects.distortion = new Tone.Distortion({
            distortion: 0,
            wet: 0
        });

        this.effects.compressor = new Tone.Compressor({
            threshold: -24,
            ratio: 4,
            attack: 0.003,
            release: 0.25
        });

        this.effects.limiter = new Tone.Limiter(-1);

        // Connect effects chain
        // Filter -> Distortion -> Delay -> Reverb -> Compressor -> Limiter -> Output
        this.effects.filter.connect(this.effects.distortion);
        this.effects.distortion.connect(this.effects.delay);
        this.effects.delay.connect(this.effects.reverb);
        this.effects.reverb.connect(this.effects.compressor);
        this.effects.compressor.connect(this.effects.limiter);

        if (this.masterOutput) {
            this.effects.limiter.connect(this.masterOutput);
        } else {
            this.effects.limiter.toDestination();
        }

        this.initialized = true;
    }

    getInput() {
        // Return the first effect in the chain for connections
        return this.effects.filter;
    }

    setReverbWet(value) {
        if (this.effects.reverb) {
            this.effects.reverb.wet.value = Math.max(0, Math.min(1, value));
        }
    }

    setReverbDecay(value) {
        if (this.effects.reverb) {
            this.effects.reverb.decay = Math.max(0.1, Math.min(10, value));
        }
    }

    setDelayWet(value) {
        if (this.effects.delay) {
            this.effects.delay.wet.value = Math.max(0, Math.min(1, value));
        }
    }

    setDelayTime(value) {
        if (this.effects.delay) {
            this.effects.delay.delayTime.value = value;
        }
    }

    setDelayFeedback(value) {
        if (this.effects.delay) {
            this.effects.delay.feedback.value = Math.max(0, Math.min(0.9, value));
        }
    }

    setFilterFrequency(value) {
        if (this.effects.filter) {
            this.effects.filter.frequency.value = Math.max(20, Math.min(20000, value));
        }
    }

    setFilterType(type) {
        if (this.effects.filter) {
            this.effects.filter.type = type;
        }
    }

    setDistortionAmount(value) {
        if (this.effects.distortion) {
            this.effects.distortion.distortion = Math.max(0, Math.min(1, value));
            this.effects.distortion.wet.value = value > 0 ? 1 : 0;
        }
    }

    // Preset effects
    applyPreset(presetName) {
        switch (presetName) {
            case 'clean':
                this.setReverbWet(0);
                this.setDelayWet(0);
                this.setFilterFrequency(20000);
                this.setDistortionAmount(0);
                break;
            case 'ambient':
                this.setReverbWet(0.5);
                this.setReverbDecay(4);
                this.setDelayWet(0.3);
                this.setDelayTime('4n');
                this.setDelayFeedback(0.4);
                this.setFilterFrequency(8000);
                this.setDistortionAmount(0);
                break;
            case 'lofi':
                this.setReverbWet(0.2);
                this.setReverbDecay(1.5);
                this.setDelayWet(0.15);
                this.setDelayTime('8n');
                this.setFilterFrequency(3000);
                this.setDistortionAmount(0.1);
                break;
            case 'space':
                this.setReverbWet(0.7);
                this.setReverbDecay(6);
                this.setDelayWet(0.5);
                this.setDelayTime('4n.');
                this.setDelayFeedback(0.6);
                this.setFilterFrequency(12000);
                this.setDistortionAmount(0);
                break;
            default:
                break;
        }
    }

    getState() {
        return {
            reverb: {
                wet: this.effects.reverb?.wet.value || 0,
                decay: this.effects.reverb?.decay || 2.5
            },
            delay: {
                wet: this.effects.delay?.wet.value || 0,
                time: this.effects.delay?.delayTime.value || '8n',
                feedback: this.effects.delay?.feedback.value || 0.3
            },
            filter: {
                frequency: this.effects.filter?.frequency.value || 5000,
                type: this.effects.filter?.type || 'lowpass'
            },
            distortion: {
                amount: this.effects.distortion?.distortion || 0
            }
        };
    }

    dispose() {
        Object.values(this.effects).forEach(effect => {
            if (effect) effect.dispose();
        });
        this.initialized = false;
    }
}

export default Effects;
