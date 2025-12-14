// AI Service for generating loops using Replicate's MusicGen model

const REPLICATE_API_URL = 'https://api.replicate.com/v1/predictions';

// Note: In production, this should be proxied through a backend
// to avoid exposing the API key in client-side code
export async function generateLoop({ prompt, style, type, duration, bpm, apiKey }) {
    if (!apiKey) {
        throw new Error('API key is required');
    }

    // Calculate duration in seconds based on bars and BPM
    const secondsPerBar = (60 / bpm) * 4; // 4 beats per bar
    const durationSeconds = duration * secondsPerBar;

    try {
        // Create prediction
        const response = await fetch(REPLICATE_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Token ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                // MusicGen model
                version: 'melody-large',
                input: {
                    prompt: prompt,
                    duration: Math.min(30, Math.max(1, durationSeconds)), // MusicGen limits
                    temperature: 1,
                    top_k: 250,
                    top_p: 0,
                    classifier_free_guidance: 3,
                }
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to create prediction');
        }

        const prediction = await response.json();

        // Poll for completion
        const result = await pollPrediction(prediction.id, apiKey);

        // Return the audio URL
        return {
            url: result.output,
            prompt,
            duration: durationSeconds
        };
    } catch (error) {
        console.error('AI generation failed:', error);
        throw error;
    }
}

async function pollPrediction(predictionId, apiKey, maxAttempts = 60) {
    for (let i = 0; i < maxAttempts; i++) {
        const response = await fetch(`${REPLICATE_API_URL}/${predictionId}`, {
            headers: {
                'Authorization': `Token ${apiKey}`,
            }
        });

        if (!response.ok) {
            throw new Error('Failed to check prediction status');
        }

        const prediction = await response.json();

        if (prediction.status === 'succeeded') {
            return prediction;
        } else if (prediction.status === 'failed') {
            throw new Error(prediction.error || 'Generation failed');
        }

        // Wait before next poll
        await new Promise(resolve => setTimeout(resolve, 2000));
    }

    throw new Error('Generation timed out');
}

// Load audio from URL and convert to AudioBuffer
export async function loadAudioFromUrl(url) {
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();

    const audioContext = new AudioContext();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    return audioBuffer;
}

// Demo mode: Generate a simple synthetic loop when no API key
export function generateDemoLoop(bpm, duration) {
    return new Promise((resolve) => {
        const audioContext = new AudioContext();
        const sampleRate = audioContext.sampleRate;
        const secondsPerBar = (60 / bpm) * 4;
        const totalSeconds = duration * secondsPerBar;
        const numSamples = Math.floor(sampleRate * totalSeconds);

        // Create stereo buffer
        const buffer = audioContext.createBuffer(2, numSamples, sampleRate);

        // Generate a simple beat pattern
        const beatsPerBar = 4;
        const totalBeats = duration * beatsPerBar;
        const samplesPerBeat = Math.floor(numSamples / totalBeats);

        for (let channel = 0; channel < 2; channel++) {
            const data = buffer.getChannelData(channel);

            for (let beat = 0; beat < totalBeats; beat++) {
                const startSample = beat * samplesPerBeat;
                const isDownbeat = beat % 4 === 0;
                const isSnare = beat % 4 === 2;

                // Kick on downbeats
                if (isDownbeat) {
                    for (let i = 0; i < 4000 && startSample + i < numSamples; i++) {
                        const t = i / sampleRate;
                        const freq = 60 * Math.exp(-t * 30);
                        data[startSample + i] += Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 20) * 0.5;
                    }
                }

                // Snare on 2 and 4
                if (isSnare) {
                    for (let i = 0; i < 3000 && startSample + i < numSamples; i++) {
                        const t = i / sampleRate;
                        data[startSample + i] += (Math.random() * 2 - 1) * Math.exp(-t * 30) * 0.3;
                    }
                }

                // Hi-hat on every beat
                for (let i = 0; i < 1500 && startSample + i < numSamples; i++) {
                    const t = i / sampleRate;
                    data[startSample + i] += (Math.random() * 2 - 1) * Math.exp(-t * 50) * 0.1;
                }
            }
        }

        resolve(buffer);
    });
}
