# Voice Note Feature for WhatsApp Financial Bot

## 🎙️ New Voice Note Processing Feature

The WhatsApp Financial Bot now supports voice note processing! Users can record voice messages containing financial information, and the bot will automatically transcribe the audio and extract income/expense data.

## ✨ How It Works

1. **Voice Recording**: Users send voice notes through WhatsApp
2. **Transcription**: Audio is transcribed using Gemini 2.5 Flash API
3. **AI Analysis**: Gemini AI analyzes the transcribed text to extract financial data
4. **Data Storage**: Valid transactions are automatically saved to Google Sheets

## 🚀 Features

### Supported Audio Formats
- OGG (WhatsApp default)
- MP3
- WAV
- M4A
- MP4 audio
- WebM

### Indonesian Language Support
- Optimized for Indonesian language transcription
- Handles various Indonesian financial terms and expressions
- Recognizes spoken numbers and currency amounts

### Smart Financial Extraction
- Automatically detects income vs expenses
- Categorizes transactions using predefined categories
- Handles multiple transactions in a single voice message
- Processes spoken currency amounts (e.g., "lima puluh ribu" = 50,000)

## 💬 Usage Examples

### Income Examples
```
🎙️ "Alhamdulillah hari ini dapat gaji tiga juta lima ratus ribu"
→ Extracts: +3,500,000 IDR, Category: Gaji

🎙️ "Kemarin terima bonus dari kantor satu juta rupiah"
→ Extracts: +1,000,000 IDR, Category: Bonus
```

### Expense Examples
```
🎙️ "Tadi beli makan siang lima puluh ribu di warung dekat kantor"
→ Extracts: -50,000 IDR, Category: Makanan

🎙️ "Bayar bensin tiga puluh ribu sama parkir lima ribu"
→ Extracts: -30,000 IDR (Transportasi), -5,000 IDR (Transportasi)
```

## 🔧 Setup Requirements

### 1. Gemini API Key
Voice transcription uses the same Gemini API key as the rest of the bot. No additional setup required!

The voice transcription feature uses your existing `GEMINI_API_KEY` from the `.env` file.

### 2. Dependencies
No additional dependencies needed! Voice transcription is now fully integrated with the existing Gemini API.

## 📊 Categories Supported

### Income Categories
- Gaji (Salary)
- Bonus
- Komisi (Commission)
- Dividen (Dividend)
- Bunga (Interest)
- Hadiah (Gift)
- Warisan (Inheritance)
- Penjualan (Sales)
- Refund
- Kembalian (Change/Return)
- Cashback

### Expense Categories
- Makanan (Food)
- Transportasi (Transportation)
- Reimburse
- Sedekah (Charity)
- Hiburan (Entertainment)
- Pengembangan Keluarga (Family Development)
- Rumah Tangga (Household)
- Pakaian (Clothing)
- Kecantikan (Beauty)
- Kesehatan (Health)

## 🎯 Technical Implementation

### New Services Added

#### VoiceTranscriptionService
- Handles audio file processing
- Manages Gemini API calls for audio transcription
- Supports multiple audio formats
- Direct base64 audio processing (no temporary files needed)

#### Enhanced GeminiService
- New `processVoiceTranscription()` method
- Specialized prompt for voice transcription analysis
- Time-aware processing with context

#### Enhanced WhatsAppService
- Voice message detection and routing
- Integrated voice + AI + sheets workflow
- User feedback during processing
- Error handling for transcription failures

### Prompt Engineering
- Specialized `FINANCIAL_VOICE_PROMPT` for voice transcriptions
- Handles speech patterns, filler words, and pronunciation variations
- Context-aware financial data extraction
- Multi-transaction support in single voice message

## 🔒 Security & Privacy

- Audio data is processed directly in memory (base64 encoding)
- No temporary files created or stored
- Transcription happens via secure Gemini API
- Same authorization controls as existing features

## 📱 User Experience

### Processing Flow
1. User sends voice note
2. Bot responds: "🎙️ Sedang memproses pesan suara Anda..."
3. Transcription and analysis happens
4. Bot responds with:
   - Transcribed text
   - Extracted transactions
   - Confirmation of saved data

### Error Handling
- Clear error messages for unsupported formats
- Helpful feedback when no financial data is found
- Fallback suggestions when transcription fails
- Graceful degradation to text input

## 🚀 Usage Instructions

### For Users
1. **Record Voice Note**: Hold the microphone button in WhatsApp
2. **Speak Clearly**: Mention amounts, transaction type, and context
3. **Send**: Release to send the voice message
4. **Wait**: Bot will process and respond with extracted data

### Example Voice Messages
```
🗣️ "Eh tadi aku beli kopi dua puluh ribu sama roti sepuluh ribu"
🗣️ "Hari ini dapat cashback dari aplikasi lima belas ribu"
🗣️ "Kemarin bayar listrik seratus lima puluh ribu"
🗣️ "Terima gaji bulan ini empat juta dua ratus ribu"
```

## 🔄 Integration with Existing Features

- Works seamlessly with existing text and image processing
- Same Google Sheets integration
- Same query and reporting features
- Same authorization and user management

## 📈 Benefits

1. **Convenience**: No need to type financial information
2. **Speed**: Faster than typing, especially for complex transactions
3. **Accuracy**: Reduces typing errors
4. **Accessibility**: Better for users who prefer voice input
5. **Multi-tasking**: Can record while doing other activities

## 🛠️ Troubleshooting

### Common Issues
1. **"Invalid Gemini API key"**: Ensure GEMINI_API_KEY is valid in .env file
2. **"Unsupported audio format"**: Use supported formats (OGG, MP3, WAV, etc.)
3. **"Cannot transcribe"**: Ensure clear audio, minimal background noise
4. **"No financial data found"**: Mention specific amounts and transaction types

### Tips for Better Results
- Speak clearly and at moderate pace
- Mention specific amounts (avoid "beberapa" or "sedikit")
- Include transaction context (what, where, when)
- Use standard Indonesian numbers ("lima puluh ribu" not "50 ribu")

## 🔮 Future Enhancements

Potential improvements:
- Support for more languages
- Voice commands for queries
- Voice response generation
- Offline transcription options
- Custom voice training for better accuracy

---

**Ready to use voice notes for your financial tracking! 🎙️💰**