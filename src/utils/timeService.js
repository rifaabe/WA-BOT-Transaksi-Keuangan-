const axios = require('axios');
const https = require('https');
require('dotenv').config();

class TimeService {
    constructor() {
        this.timezone = 'Asia/Jakarta';
        this.rapidApiKey = process.env.RAPIDAPI_KEY;
        // Primary and backup time API endpoints (ordered by reliability)
        this.timeApis = [
            {
                name: 'RapidAPI WorldTime',
                useHttps: true,
                parser: (data) => ({
                    currentTime: data.datetime,
                    timezone: data.timezone,
                    date: data.datetime.split('T')[0],
                    time: data.datetime.split('T')[1].split('.')[0],
                    dayOfWeek: new Date(data.datetime).toLocaleDateString('en-US', { weekday: 'long' }),
                    dayOfYear: data.day_of_year,
                    week: data.week_number,
                    month: new Date(data.datetime).getMonth() + 1,
                    year: new Date(data.datetime).getFullYear()
                })
            },
            {
                name: 'WorldTimeAPI',
                url: 'http://worldtimeapi.org/api/timezone/Asia/Jakarta',
                parser: (data) => ({
                    currentTime: data.datetime,
                    timezone: data.timezone,
                    date: data.datetime.split('T')[0],
                    time: data.datetime.split('T')[1].split('.')[0],
                    dayOfWeek: new Date(data.datetime).toLocaleDateString('en-US', { weekday: 'long' }),
                    dayOfYear: data.day_of_year,
                    week: data.week_number,
                    month: new Date(data.datetime).getMonth() + 1,
                    year: new Date(data.datetime).getFullYear()
                })
            },
            {
                name: 'TimeZoneDB',
                url: 'http://api.timezonedb.com/v2.1/get-time-zone?key=demo&format=json&by=zone&zone=Asia/Jakarta',
                parser: (data) => {
                    const date = new Date(data.formatted);
                    return {
                        currentTime: date.toISOString(),
                        timezone: data.zoneName,
                        date: data.formatted.split(' ')[0],
                        time: data.formatted.split(' ')[1],
                        dayOfWeek: date.toLocaleDateString('en-US', { weekday: 'long' }),
                        dayOfYear: Math.floor((date - new Date(date.getFullYear(), 0, 1)) / (1000 * 60 * 60 * 24)) + 1,
                        week: Math.ceil(((date - new Date(date.getFullYear(), 0, 1)) / (1000 * 60 * 60 * 24) + 1) / 7),
                        month: date.getMonth() + 1,
                        year: date.getFullYear()
                    };
                }
            },
            {
                name: 'TimeAPI.io',
                url: 'https://timeapi.io/api/Time/current/zone?timeZone=Asia/Jakarta',
                parser: (data) => ({
                    currentTime: data.dateTime,
                    timezone: data.timeZone,
                    date: data.date,
                    time: data.time,
                    dayOfWeek: data.dayOfWeek,
                    dayOfYear: data.dayOfYear,
                    week: data.week,
                    month: data.month,
                    year: data.year
                })
            }
        ];
        this.cachedTime = null;
        this.cacheExpiry = null;
        this.cacheLifetime = 60000; // 1 minute cache
    }

    async fetchFromRapidAPI() {
        return new Promise((resolve, reject) => {
            if (!this.rapidApiKey) {
                return reject(new Error('RapidAPI key not configured'));
            }

            const options = {
                method: 'GET',
                hostname: 'world-time-api3.p.rapidapi.com',
                port: null,
                path: '/timezone/Asia/Jakarta',
                headers: {
                    'x-rapidapi-key': this.rapidApiKey,
                    'x-rapidapi-host': 'world-time-api3.p.rapidapi.com'
                },
                timeout: 8000
            };

            const req = https.request(options, function (res) {
                const chunks = [];

                res.on('data', function (chunk) {
                    chunks.push(chunk);
                });

                res.on('end', function () {
                    try {
                        const body = Buffer.concat(chunks);
                        const data = JSON.parse(body.toString());
                        resolve(data);
                    } catch (parseError) {
                        reject(new Error('Failed to parse RapidAPI response'));
                    }
                });
            });

            req.on('error', function(err) {
                reject(err);
            });

            req.on('timeout', function() {
                req.destroy();
                reject(new Error('RapidAPI request timeout'));
            });

            req.end();
        });
    }

    async getCurrentTime() {
        try {
            // Check if we have valid cached time
            if (this.cachedTime && this.cacheExpiry && Date.now() < this.cacheExpiry) {
                console.log('Using cached time:', this.cachedTime);
                return this.cachedTime;
            }

            // Try each API endpoint in order
            for (const api of this.timeApis) {
                try {
                    console.log(`Fetching current time from ${api.name}...`);
                    
                    let responseData;
                    if (api.useHttps) {
                        // Use RapidAPI with native HTTPS
                        responseData = await this.fetchFromRapidAPI();
                    } else {
                        // Use axios for other APIs
                        const response = await axios.get(api.url, {
                            timeout: 8000,
                            headers: {
                                'User-Agent': 'Bebong-Bot/1.0'
                            }
                        });
                        responseData = response.data;
                    }

                    const timeData = api.parser(responseData);

                    // Cache the result
                    this.cachedTime = timeData;
                    this.cacheExpiry = Date.now() + this.cacheLifetime;

                    console.log(`Current Jakarta time fetched from ${api.name}:`, timeData.currentTime);
                    return timeData;

                } catch (apiError) {
                    console.warn(`Failed to fetch time from ${api.name}:`, apiError.message);
                    // Continue to next API
                    continue;
                }
            }

            // If all APIs fail, use fallback
            throw new Error('All time APIs failed');

        } catch (error) {
            console.error('Error fetching time from all APIs:', error.message);
            
            // Fallback to local time with Jakarta timezone
            const fallbackTime = this.getFallbackTime();
            console.log('Using fallback time:', fallbackTime);
            return fallbackTime;
        }
    }

    getFallbackTime() {
        // Fallback using JavaScript Date with Jakarta timezone offset
        const now = new Date();
        const jakartaTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
        
        // More accurate day of year calculation
        const startOfYear = new Date(jakartaTime.getFullYear(), 0, 1);
        const dayOfYear = Math.floor((jakartaTime - startOfYear) / (1000 * 60 * 60 * 24)) + 1;
        
        // ISO week calculation
        const startOfWeek = new Date(jakartaTime);
        startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1);
        const startOfISOYear = new Date(startOfWeek.getFullYear(), 0, 1);
        const week = Math.ceil(((startOfWeek - startOfISOYear) / (1000 * 60 * 60 * 24) + 1) / 7);
        
        return {
            currentTime: jakartaTime.toISOString(),
            timezone: 'Asia/Jakarta',
            date: jakartaTime.toISOString().split('T')[0],
            time: jakartaTime.toTimeString().split(' ')[0],
            dayOfWeek: jakartaTime.toLocaleDateString('en-US', { weekday: 'long' }),
            dayOfYear: dayOfYear,
            week: week,
            month: jakartaTime.getMonth() + 1,
            year: jakartaTime.getFullYear(),
            isFallback: true
        };
    }

    formatTimeForPrompt() {
        return this.getCurrentTime().then(timeData => {
            const indonesianDay = this.getIndonesianDayName(timeData.dayOfWeek);
            const indonesianMonth = this.getIndonesianMonthName(timeData.month);
            
            return `
INFORMASI WAKTU SAAT INI (Jakarta, Indonesia):
- Tanggal dan Waktu: ${timeData.currentTime}
- Zona Waktu: ${timeData.timezone}
- Hari: ${indonesianDay}
- Tanggal: ${timeData.date}
- Jam: ${timeData.time}
- Bulan: ${indonesianMonth}
- Tahun: ${timeData.year}
${timeData.isFallback ? '(Menggunakan waktu fallback)' : ''}

Gunakan informasi ini untuk memahami konteks waktu "hari ini", "kemarin", "besok", dll dalam pesan pengguna.
            `.trim();
        });
    }

    getIndonesianDayName(englishDay) {
        const dayMap = {
            'Monday': 'Senin',
            'Tuesday': 'Selasa', 
            'Wednesday': 'Rabu',
            'Thursday': 'Kamis',
            'Friday': 'Jumat',
            'Saturday': 'Sabtu',
            'Sunday': 'Minggu'
        };
        return dayMap[englishDay] || englishDay;
    }

    getIndonesianMonthName(monthNumber) {
        const months = [
            'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
            'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ];
        return months[monthNumber - 1] || monthNumber;
    }
}

module.exports = TimeService; 