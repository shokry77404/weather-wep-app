
        const API_KEY = '5f472b7acba333cd8a035ea85a0d4d4c';
        
      
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        const weatherIcon = document.getElementById('weather-icon');
        const currentTemp = document.getElementById('current-temp');
        const tempUnit = document.getElementById('temp-unit');
        const weatherCondition = document.getElementById('weather-condition');
        const currentDate = document.getElementById('current-date');
        const currentLocation = document.getElementById('current-location');
        const celsiusBtn = document.getElementById('celsius-btn');
        const fahrenheitBtn = document.getElementById('fahrenheit-btn');
        const forecastContainer = document.getElementById('forecast-container');
        const windSpeed = document.getElementById('wind-speed');
        const windDirectionIcon = document.getElementById('wind-direction-icon');
        const windDirection = document.getElementById('wind-direction');
        const humidity = document.getElementById('humidity');
        const humidityBar = document.getElementById('humidity-bar');
        const visibility = document.getElementById('visibility');
        const airPressure = document.getElementById('air-pressure');
        const errorMessage = document.getElementById('error-message');
        const successMessage = document.getElementById('success-message');
        const weatherImage = document.getElementById('weather-image');
        const sidebarLoading = document.getElementById('sidebar-loading');
        const mainLoading = document.getElementById('main-loading');
        const highlightsContainer = document.getElementById('highlights-container');
        
 
        let isCelsius = true;
        let currentWeatherData = null;
        let forecastData = null;
        

        document.addEventListener('DOMContentLoaded', () => {

            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    position => {
                        const { latitude, longitude } = position.coords;
                        getWeatherDataByCoords(latitude, longitude);
                    },
                    error => {
                        console.error('Geolocation error:', error);
                        getWeatherDataByCity('London');
                    },
                    { timeout: 10000 }
                );
            } else {
                getWeatherDataByCity('London');
            }
            
        
            searchBtn.addEventListener('click', handleSearch);
            searchInput.addEventListener('keypress', e => {
                if (e.key === 'Enter') handleSearch();
            });
            
            celsiusBtn.addEventListener('click', () => toggleTemperatureUnit(true));
            fahrenheitBtn.addEventListener('click', () => toggleTemperatureUnit(false));
        });
        
   
        function handleSearch() {
            const city = searchInput.value.trim();
            if (city) {
                getWeatherDataByCity(city);
                searchInput.value = '';
            }
        }
        
      
        function toggleTemperatureUnit(celsius) {
            if (celsius === isCelsius) return;
            
            isCelsius = celsius;
            celsiusBtn.classList.toggle('active', celsius);
            fahrenheitBtn.classList.toggle('active', !celsius);
            tempUnit.textContent = isCelsius ? '°C' : '°F';
            
            updateTemperatureDisplay();
        }
        
       
        async function getWeatherDataByCity(city) {
            try {
                showLoading();
                hideMessages();
                
               
                const currentWeatherResponse = await fetch(
                    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
                );
                
                if (!currentWeatherResponse.ok) {
                    throw new Error('City not found');
                }
                
                currentWeatherData = await currentWeatherResponse.json();
                
               
                const forecastResponse = await fetch(
                    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
                );
                
                if (!forecastResponse.ok) {
                    throw new Error('Forecast data unavailable');
                }
                
                forecastData = await forecastResponse.json();
                
                updateUI();
                showSuccess('Weather data updated successfully!');
            } catch (error) {
                console.error('Error fetching weather data:', error);
                showError('City not found. Please try another search.');
            } finally {
                hideLoading();
            }
        }
        
    
        async function getWeatherDataByCoords(lat, lon) {
            try {
                showLoading();
                hideMessages();
                
                
                const currentWeatherResponse = await fetch(
                    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
                );
                
                currentWeatherData = await currentWeatherResponse.json();
                
                
                const forecastResponse = await fetch(
                    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
                );
                
                forecastData = await forecastResponse.json();
                
                updateUI();
            } catch (error) {
                console.error('Error fetching weather data:', error);
                showError('Unable to fetch weather data. Please try again.');
            } finally {
                hideLoading();
            }
        }
        

        function updateUI() {
            if (!currentWeatherData || !forecastData) return;
            
         
            const temp = Math.round(currentWeatherData.main.temp);
            currentTemp.textContent = isCelsius ? temp : celsiusToFahrenheit(temp);
            
            weatherCondition.textContent = currentWeatherData.weather[0].main;
            currentLocation.textContent = `${currentWeatherData.name}, ${currentWeatherData.sys.country}`;

            const iconCode = currentWeatherData.weather[0].icon;
            weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
            weatherIcon.alt = currentWeatherData.weather[0].description;
            weatherIcon.style.display = 'block';
            sidebarLoading.style.display = 'none';
            
            
            setWeatherBackground(currentWeatherData.weather[0].main);
            
      
            const now = new Date();
            const options = { weekday: 'short', day: 'numeric', month: 'short' };
            currentDate.textContent = `Today • ${now.toLocaleDateString('en-US', options)}`;
            
           
            windSpeed.textContent = isCelsius 
                ? Math.round(currentWeatherData.wind.speed * 2.23694) 
                : Math.round(currentWeatherData.wind.speed * 2.23694);
            
            const deg = currentWeatherData.wind.deg;
            windDirectionIcon.style.transform = `rotate(${deg}deg)`;
            windDirection.textContent = getWindDirection(deg);
            
            humidity.textContent = currentWeatherData.main.humidity;
            humidityBar.style.width = `${currentWeatherData.main.humidity}%`;
            
          
            const visibilityMiles = (currentWeatherData.visibility / 1609.34).toFixed(1);
            visibility.textContent = visibilityMiles;
            
            airPressure.textContent = currentWeatherData.main.pressure;
            
            updateForecast();
            

            setTimeout(() => {
                document.querySelectorAll('.weather-card, .highlight-card').forEach(card => {
                    card.classList.add('animate-in');
                });
            }, 100);
        }
        
  
        function updateTemperatureDisplay() {
            if (!currentWeatherData) return;
            
            const temp = Math.round(currentWeatherData.main.temp);
            currentTemp.textContent = isCelsius ? temp : celsiusToFahrenheit(temp);
            
        
            updateForecast();
        }
        
    
        function updateForecast() {
            if (!forecastData) return;
            
            
            forecastContainer.innerHTML = '';
            
       
            const dailyForecasts = [];
            const seenDays = new Set();
            
            for (const forecast of forecastData.list) {
                const date = new Date(forecast.dt * 1000);
                const day = date.toDateString();
                
                
                if (!seenDays.has(day) && date.getHours() >= 12) {
                    seenDays.add(day);
                    dailyForecasts.push(forecast);
                    
                    if (dailyForecasts.length === 5) break;
                }
            }
            
          
            dailyForecasts.forEach(forecast => {
                const date = new Date(forecast.dt * 1000);
                const options = { weekday: 'short', day: 'numeric', month: 'short' };
                const formattedDate = date.toLocaleDateString('en-US', options);
                
                const minTemp = Math.round(forecast.main.temp_min);
                const maxTemp = Math.round(forecast.main.temp_max);
                
                const card = document.createElement('div');
                card.className = 'weather-card';
                card.innerHTML = `
                    <div class="card-date">${formattedDate}</div>
                    <div class="card-icon">
                        <img src="https://openweathermap.org/img/wn/${forecast.weather[0].icon}@2x.png" alt="${forecast.weather[0].description}">
                    </div>
                    <div class="card-temps">
                        <div class="card-max-temp">${isCelsius ? maxTemp : celsiusToFahrenheit(maxTemp)}°</div>
                        <div class="card-min-temp">${isCelsius ? minTemp : celsiusToFahrenheit(minTemp)}°</div>
                    </div>
                `;
                
                forecastContainer.appendChild(card);
            });
        }
        
    
        function celsiusToFahrenheit(c) {
            return Math.round((c * 9/5) + 32);
        }
        
       
        function getWindDirection(deg) {
            const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
            const index = Math.round(deg / 22.5) % 16;
            return directions[index];
        }
        
      
        function setWeatherBackground(condition) {
            const conditionMap = {
                'Clear': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80")',
                'Clouds': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1518837695005-2083093ee35b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80")',
                'Rain': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1433863448220-8124d27656ce?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80")',
                'Snow': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1491002052546-bf38f186af56?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1208&q=80")',
                'Thunderstorm': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1509506489701-2b6b8215cf79?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80")',
                'Drizzle': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=687&q=80")',
                'Mist': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1065&q=80")',
                'Smoke': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80")',
                'Haze': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80")',
                'Dust': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80")',
                'Fog': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1065&q=80")',
                'Sand': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80")',
                'Ash': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80")',
                'Squall': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1065&q=80")',
                'Tornado': 'linear-gradient(rgba(30, 33, 58, 0.9), rgba(30, 33, 58, 0.9)), url("https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1065&q=80")'
            };
            
            weatherImage.style.backgroundImage = conditionMap[condition] || conditionMap['Clear'];
            weatherImage.style.backgroundSize = 'cover';
            weatherImage.style.backgroundPosition = 'center';
        }
        
        
        function showLoading() {
            document.body.classList.add('loading');
            mainLoading.style.display = 'flex';
            weatherIcon.style.display = 'none';
            sidebarLoading.style.display = 'flex';
        }
        
       
        function hideLoading() {
            document.body.classList.remove('loading');
            mainLoading.style.display = 'none';
        }
        
      
        function showError(message) {
            errorMessage.textContent = message;
            errorMessage.style.display = 'block';
            
    
            setTimeout(hideMessages, 5000);
        }
        

        function showSuccess(message) {
            successMessage.textContent = message;
            successMessage.style.display = 'block';
       
            setTimeout(hideMessages, 3000);
        }
        
    
        function hideMessages() {
            errorMessage.style.display = 'none';
            successMessage.style.display = 'none';
        }