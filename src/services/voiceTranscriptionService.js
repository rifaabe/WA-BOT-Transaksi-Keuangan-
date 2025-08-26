const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');
const path = require('path');

class VoiceTranscriptionService {
    constructor(apiKey) {
        this.genAI = new GoogleGenAI({ apiKey: apiKey });
    }

    /**
     * Transcribe voice note to text using Gemini API
     * @param {Buffer} audioBuffer - Audio file buffer
     * @param {string} fileName - Original file name for reference
     * @returns {Promise<string>} Transcribed text
     */
    async transcribeVoiceNote(audioBuffer, fileName = 'voice_note.ogg') {
        try {
            console.log('🎙️ Transcribing voice note using Gemini API...');
            
            // Convert buffer to base64 for Gemini API
            const base64Audio = audioBuffer.toString('base64');
            
            // Determine mime type based on file extension
            const mimeType = this.getMimeTypeFromFileName(fileName);
            
            const prompt = `
Tolong transkripsi audio ini ke dalam teks bahasa Indonesia. 
Audio ini berisi informasi keuangan seperti pendapatan, pengeluaran, atau transaksi keuangan.
Harap transkripsi dengan akurat, terutama angka dan mata uang.
Jika ada kata yang tidak jelas, gunakan konteks untuk menebak kata yang paling masuk akal.
Berikan hasil transkripsi dalam teks biasa tanpa format tambahan.
`;

            const result = await this.genAI.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: [{
                    role: 'user',
                    parts: [
                        { text: prompt },
                        {
                            inlineData: {
                                data: base64Audio,
                                mimeType: mimeType
                            }
                        }
                    ]
                }]
            });
            
            const transcription = result.text?.trim() || '';
            
            console.log('✅ Voice transcription completed:', transcription.substring(0, 100) + '...');
            
            if (!transcription) {
                throw new Error('Tidak ada hasil transkripsi dari Gemini API');
            }
            
            return transcription;
            
        } catch (error) {
            console.error('❌ Error transcribing voice note:', error);
            throw new Error(`Gagal melakukan transkripsi suara: ${error.message}`);
        }
    }

    /**
     * Get mime type from filename for Gemini API
     * @param {string} fileName - File name with extension
     * @returns {string} Mime type
     */
    getMimeTypeFromFileName(fileName) {
        const extension = fileName.toLowerCase().split('.').pop();
        const mimeTypes = {
            'ogg': 'audio/ogg',
            'mp3': 'audio/mpeg',
            'wav': 'audio/wav',
            'm4a': 'audio/mp4',
            'mp4': 'audio/mp4',
            'webm': 'audio/webm',
            'aac': 'audio/aac'
        };
        
        return mimeTypes[extension] || 'audio/ogg'; // Default fallback
    }

    /**
     * Check if the audio format is supported by Gemini
     * @param {string} mimetype - Audio file mimetype
     * @returns {boolean} True if supported
     */
    isSupportedAudioFormat(mimetype) {
        // Gemini supports these audio formats
        const supportedFormats = [
            'audio/ogg',
            'audio/mpeg',
            'audio/mp3',
            'audio/wav',
            'audio/m4a',
            'audio/mp4',
            'audio/webm',
            'audio/aac'
        ];
        
        return supportedFormats.some(format => mimetype.includes(format));
    }

    /**
     * Get appropriate file extension based on mimetype
     * @param {string} mimetype - Audio file mimetype
     * @returns {string} File extension
     */
    getFileExtension(mimetype) {
        if (mimetype.includes('ogg')) return 'ogg';
        if (mimetype.includes('mpeg') || mimetype.includes('mp3')) return 'mp3';
        if (mimetype.includes('wav')) return 'wav';
        if (mimetype.includes('m4a')) return 'm4a';
        if (mimetype.includes('mp4')) return 'mp4';
        if (mimetype.includes('webm')) return 'webm';
        if (mimetype.includes('aac')) return 'aac';
        return 'ogg'; // Default fallback
    }
}

module.exports = VoiceTranscriptionService;