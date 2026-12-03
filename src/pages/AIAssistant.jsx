import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { FaRobot, FaBell, FaLightbulb, FaTrain, FaClock, FaMicrophone, FaMicrophoneSlash, FaVolumeUp, FaPaperPlane, FaUser } from "react-icons/fa";

const AIAssistant = () => {
  const { user } = useAuth();
  const [trainNumber, setTrainNumber] = useState("");
  const [aiGuidance, setAiGuidance] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [journeyInsights, setJourneyInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("guidance");
  
  // Voice and Chat features
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [showPopupNotification, setShowPopupNotification] = useState(false);
  const [popupNotification, setPopupNotification] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');
  const [voiceLanguage, setVoiceLanguage] = useState('en-US');
  
  const recognitionRef = useRef(null);
  const synthRef = useRef(null);
  const chatEndRef = useRef(null);

  // Language configurations
  const languages = {
    'en-US': { name: 'English', voice: 'en-US', flag: '🇺🇸' },
    'hi-IN': { name: 'हिंदी', voice: 'hi-IN', flag: '🇮🇳' }
  };

  // Initialize voice recognition and synthesis
  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = selectedLanguage;
      
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setChatInput(transcript);
        setIsListening(false);
        
        // Auto-process voice input
        if (transcript.toLowerCase().includes('train') || transcript.includes('ट्रेन')) {
          const trainMatch = transcript.match(/\d{5}/);
          if (trainMatch) {
            setTrainNumber(trainMatch[0]);
            handleVoiceTrainQuery(trainMatch[0]);
          }
        } else {
          handleChatMessage(transcript, true);
        }
      };
      
      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };
      
      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
    
    // Initialize speech synthesis
    if ('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [selectedLanguage]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  // Auto-refresh notifications every 30 seconds
  useEffect(() => {
    if (user && trainNumber) {
      const interval = setInterval(() => {
        fetchNotifications();
        checkForPopupNotifications();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [user, trainNumber]);

  // Voice recognition functions
  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.lang = selectedLanguage;
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  // Text-to-speech function with language support
  const speakText = (text) => {
    if (synthRef.current && !isSpeaking) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      utterance.lang = voiceLanguage;
      
      // Try to find a voice for the selected language
      const voices = synthRef.current.getVoices();
      const voice = voices.find(v => v.lang.startsWith(voiceLanguage.split('-')[0]));
      if (voice) {
        utterance.voice = voice;
      }
      
      utterance.onend = () => {
        setIsSpeaking(false);
      };
      
      utterance.onerror = () => {
        setIsSpeaking(false);
      };
      
      synthRef.current.speak(utterance);
    }
  };

  // Stop speaking
  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  };

  // Language change handler
  const handleLanguageChange = (langCode) => {
    setSelectedLanguage(langCode);
    setVoiceLanguage(langCode);
    
    // Update recognition language
    if (recognitionRef.current) {
      recognitionRef.current.lang = langCode;
    }
  };

  // Handle voice train query
  const handleVoiceTrainQuery = async (trainNum) => {
    setTrainNumber(trainNum);
    await fetchAIGuidance(trainNum);
    await fetchNotifications(trainNum);
    await fetchJourneyInsights(trainNum);
    
    // Speak the response
    if (aiGuidance) {
      const message = selectedLanguage === 'hi-IN' ? 
        `ट्रेन ${trainNum} की जानकारी मिल गई है।` :
        selectedLanguage === 'mr-IN' ?
        `ट्रेन ${trainNum} ची माहिती मिळाली आहे.` :
        `I found information about train ${trainNum}.`;
      speakText(message);
    }
  };

  // Chat functionality
  const handleChatMessage = async (message, isVoice = false) => {
    const newMessage = {
      id: Date.now(),
      text: message,
      sender: 'user',
      timestamp: new Date(),
      isVoice
    };
    
    setChatMessages(prev => [...prev, newMessage]);
    setChatInput("");
    
    // Generate AI response
    const aiResponse = generateAIResponse(message);
    const aiMessage = {
      id: Date.now() + 1,
      text: aiResponse,
      sender: 'ai',
      timestamp: new Date()
    };
    
    setTimeout(() => {
      setChatMessages(prev => [...prev, aiMessage]);
      if (isVoice) {
        speakText(aiResponse);
      }
    }, 1000);
  };

  // Generate AI response with comprehensive project knowledge and multilingual support
  const generateAIResponse = (userMessage) => {
    const message = userMessage.toLowerCase().trim();
    const isHindi = selectedLanguage === 'hi-IN';
    
    // Route Rover Project-Specific AI Responses
    
    // Direct project questions
    if (message.includes('what is this') || message.includes('what is route rover') || message.includes('about this project')) {
      if (isHindi) {
        return "यह Route Rover है - आपका अपना train reservation system। यह IRCTC की तरह है लेकिन AI features के साथ। आप यहाँ train book कर सकते हैं, real-time tracking देख सकते हैं, voice commands use कर सकते हैं। यह आपका personal train booking assistant है।";
      }
      return "This is Route Rover - your own train reservation system. It works like IRCTC but with AI features. You can book trains, track them in real-time, use voice commands. It's your personal train booking assistant built with modern technology.";
    }

    // Specific train queries with YOUR system data
    const trainNumberMatch = message.match(/\b(12307|12301|12309|12310|12127|12128|12603|12604|12785|12786|11029|11030|12759|12760)\b/);
    if (trainNumberMatch) {
      const trainNumber = trainNumberMatch[0];
      const trainInfo = {
        '12307': { name: 'Belagavi Special Express', route: 'Belagavi → Hubli → Dharwad → Pune → Mumbai', time: 'Departs 2:30 PM' },
        '12301': { name: 'Rajdhani Express', route: 'Delhi → Gwalior → Bhopal → Nagpur → Mumbai', time: 'Departs 4:55 PM' },
        '12309': { name: 'Bangalore Express', route: 'Delhi → Bhopal → Nagpur → Hyderabad → Bangalore', time: 'Departs 8:50 PM' },
        '12310': { name: 'Delhi Express', route: 'Bangalore → Hyderabad → Nagpur → Bhopal → Delhi', time: 'Departs 8:50 PM' },
        '12127': { name: 'Pune Express', route: 'Mumbai → Lonavala → Pune', time: 'Departs 7:15 AM' },
        '12128': { name: 'Pune Express', route: 'Pune → Lonavala → Mumbai', time: 'Departs 6:45 PM' },
        '12603': { name: 'Hyderabad Express', route: 'Chennai → Vijayawada → Hyderabad', time: 'Departs 9:45 PM' },
        '12604': { name: 'Hyderabad Express', route: 'Hyderabad → Vijayawada → Chennai', time: 'Departs 9:45 PM' },
        '12785': { name: 'Tirupati Express', route: 'Chennai → Chengalpattu → Tirupati', time: 'Departs 6:30 AM' },
        '12786': { name: 'Tirupati Express', route: 'Tirupati → Chengalpattu → Chennai', time: 'Departs 5:30 PM' },
        '11029': { name: 'Koyna Express', route: 'Mumbai → Pune → Satara → Miraj', time: 'Departs 10:30 PM' },
        '11030': { name: 'Koyna Express', route: 'Miraj → Satara → Pune → Mumbai', time: 'Departs 10:30 PM' },
        '12759': { name: 'Charminar Express', route: 'Hyderabad → Vijayawada → Chennai', time: 'Departs 5:35 PM' },
        '12760': { name: 'Charminar Express', route: 'Chennai → Vijayawada → Hyderabad', time: 'Departs 8:15 AM' }
      };
      
      const train = trainInfo[trainNumber];
      if (isHindi) {
        return `आपके Route Rover system में Train ${trainNumber} (${train.name}) available है। Route: ${train.route}। ${train.time}। आप इसे book कर सकते हैं Reservation page से, real-time tracking देख सकते हैं, और AI guidance भी मिल सकती है।`;
      }
      return `In your Route Rover system, Train ${trainNumber} (${train.name}) is available. Route: ${train.route}. ${train.time}. You can book it from Reservation page, track it real-time, and get AI guidance.`;
    }

    // How to use YOUR system
    if (message.includes('how to book') || message.includes('book ticket') || message.includes('reservation')) {
      if (isHindi) {
        return "आपके Route Rover system में booking करने के लिए: 1) Dashboard पर जाएं, 2) Reservation click करें, 3) From/To stations select करें, 4) Date choose करें, 5) Search Trains दबाएं, 6) Train select करें, 7) Passenger details भरें, 8) Payment करें। आपका ticket तुरंत confirm हो जाएगा।";
      }
      return "To book in your Route Rover system: 1) Go to Dashboard, 2) Click Reservation, 3) Select From/To stations, 4) Choose date, 5) Click Search Trains, 6) Select train, 7) Fill passenger details, 8) Make payment. Your ticket will be confirmed instantly.";
    }

    // Real-time tracking in YOUR system
    if (message.includes('track') || message.includes('where is train') || message.includes('train location')) {
      if (isHindi) {
        return "आपके Route Rover system में train tracking के लिए: Real-time Train Tracking page पर जाएं, train number enter करें। आपको live location, delay info, next stations, arrival time सब मिलेगा। AI predictions भी हैं delay के लिए।";
      }
      return "For train tracking in your Route Rover system: Go to Real-time Train Tracking page, enter train number. You'll get live location, delay info, next stations, arrival time. AI predictions are also available for delays.";
    }

    // Voice features in YOUR system
    if (message.includes('voice') || message.includes('speak') || message.includes('voice command')) {
      if (isHindi) {
        return "आपके Route Rover system में voice features: Voice Input button दबाएं, अपना question बोलें। AI आपको voice में reply देगा। English और Hindi दोनों support करता है। Train booking, tracking, सब कुछ voice से कर सकते हैं।";
      }
      return "Voice features in your Route Rover system: Click Voice Input button, speak your question. AI will reply with voice. Supports both English and Hindi. You can do train booking, tracking, everything with voice.";
    }

    // Dashboard features in YOUR system
    if (message.includes('dashboard') || message.includes('what can i do') || message.includes('features')) {
      if (isHindi) {
        return "आपके Route Rover Dashboard में: Booking History देख सकते हैं, Upcoming journeys, Ticket download कर सकते हैं, Real-time tracking, Station information, AI Assistant, Voice commands। सब कुछ एक जगह है।";
      }
      return "In your Route Rover Dashboard: View Booking History, Upcoming journeys, Download tickets, Real-time tracking, Station information, AI Assistant, Voice commands. Everything in one place.";
    }

    // Payment in YOUR system
    if (message.includes('payment') || message.includes('pay') || message.includes('money')) {
      if (isHindi) {
        return "आपके Route Rover system में payment: Credit/Debit cards, Net banking, UPI, Digital wallets सब accept करता है। Secure gateway है, encryption के साथ। Payment fail हो तो automatic refund। Payment history Dashboard में देख सकते हैं।";
      }
      return "Payment in your Route Rover system: Accepts Credit/Debit cards, Net banking, UPI, Digital wallets. Secure gateway with encryption. Auto refund if payment fails. View payment history in Dashboard.";
    }

    // Station information in YOUR system
    if (message.includes('station') || message.includes('station info') || message.includes('pune') || message.includes('tirupati') || message.includes('miraj') || message.includes('chennai') || message.includes('hyderabad')) {
      // Check for specific station queries
      if (message.includes('pune')) {
        if (isHindi) {
          return "आपके Route Rover system में Pune Station की जानकारी: यह Maharashtra का educational hub है। 6 platforms हैं। Famous attractions: Shaniwar Wada, Aga Khan Palace, Sinhagad Fort। Train 12127/12128 Pune Express से Mumbai connect होता है।";
        }
        return "Pune Station in your Route Rover system: Educational hub of Maharashtra with 6 platforms. Famous attractions: Shaniwar Wada, Aga Khan Palace, Sinhagad Fort. Connected to Mumbai via Train 12127/12128 Pune Express.";
      }
      
      if (message.includes('tirupati')) {
        if (isHindi) {
          return "आपके Route Rover system में Tirupati Station की जानकारी: Lord Venkateswara Temple का gateway है। 8 platforms हैं। Major pilgrimage destination। Train 12785/12786 Tirupati Express से Chennai connect होता है। Temple prasadam counters available हैं।";
        }
        return "Tirupati Station in your Route Rover system: Gateway to Lord Venkateswara Temple with 8 platforms. Major pilgrimage destination. Connected to Chennai via Train 12785/12786 Tirupati Express. Temple prasadam counters available.";
      }
      
      if (message.includes('miraj')) {
        if (isHindi) {
          return "आपके Route Rover system में Miraj Junction की जानकारी: Historic railway junction है। 6 platforms हैं। Famous for classical music heritage। Train 11029/11030 Koyna Express से Mumbai connect होता है। Handloom textiles की shopping कर सकते हैं।";
        }
        return "Miraj Junction in your Route Rover system: Historic railway junction with 6 platforms. Famous for classical music heritage. Connected to Mumbai via Train 11029/11030 Koyna Express. Shopping for handloom textiles available.";
      }
      
      if (message.includes('chennai')) {
        if (isHindi) {
          return "आपके Route Rover system में Chennai Central की जानकारी: South India का gateway है। 12 platforms हैं। Beautiful Indo-Saracenic architecture। Multiple trains available - Hyderabad Express, Tirupati Express, Charminar Express। Marina Beach nearby है।";
        }
        return "Chennai Central in your Route Rover system: Gateway to South India with 12 platforms. Beautiful Indo-Saracenic architecture. Multiple trains available - Hyderabad Express, Tirupati Express, Charminar Express. Marina Beach nearby.";
      }
      
      if (message.includes('hyderabad')) {
        if (isHindi) {
          return "आपके Route Rover system में Hyderabad Deccan की जानकारी: City of Nizams है। 8 platforms हैं। Famous for Hyderabadi biryani। IT hub भी है। Multiple trains - Hyderabad Express, Charminar Express। Charminar, Golconda Fort nearby हैं।";
        }
        return "Hyderabad Deccan in your Route Rover system: City of Nizams with 8 platforms. Famous for Hyderabadi biryani and IT hub. Multiple trains - Hyderabad Express, Charminar Express. Charminar, Golconda Fort nearby.";
      }
      
      if (isHindi) {
        return "आपके Route Rover system में Station page पर जाएं। अब नए stations भी add हुए हैं - Pune, Tirupati, Miraj, Chennai, Hyderabad। हर station की complete information है - facilities, attractions, trains। कोई specific station के बारे में पूछें।";
      }
      return "In your Route Rover system, go to Station page. New stations have been added - Pune, Tirupati, Miraj, Chennai, Hyderabad. Complete information about each station - facilities, attractions, trains. Ask about any specific station.";
    }

    // Technical questions about YOUR system
    if (message.includes('how it works') || message.includes('technology') || message.includes('built with')) {
      if (isHindi) {
        return "आपका Route Rover system React.js frontend और Node.js backend के साथ बना है। SQLite database use करता है, JWT authentication, Web Speech API for voice, Tailwind CSS for design। Modern, responsive, mobile-friendly है।";
      }
      return "Your Route Rover system is built with React.js frontend and Node.js backend. Uses SQLite database, JWT authentication, Web Speech API for voice, Tailwind CSS for design. Modern, responsive, mobile-friendly.";
    }

    // Comparison with IRCTC - YOUR system advantages
    if (message.includes('irctc') || message.includes('different') || message.includes('better')) {
      if (isHindi) {
        return "आपका Route Rover IRCTC से बेहतर है क्योंकि: AI voice assistant है, bilingual support, better UI/UX, real-time AI predictions, smart notifications, modern design। IRCTC की सभी features plus AI की power।";
      }
      return "Your Route Rover is better than IRCTC because: Has AI voice assistant, bilingual support, better UI/UX, real-time AI predictions, smart notifications, modern design. All IRCTC features plus AI power.";
    }

    // Help with YOUR system
    if (message.includes('help') || message.includes('how to use') || message.includes('guide')) {
      if (isHindi) {
        return "आपके Route Rover system में मैं help कर सकता हूं: Train booking, Real-time tracking, Voice commands, Station info, Payment issues, Dashboard navigation। कोई specific question पूछें - मैं आपके system के बारे में सब जानता हूं।";
      }
      return "I can help with your Route Rover system: Train booking, Real-time tracking, Voice commands, Station info, Payment issues, Dashboard navigation. Ask any specific question - I know everything about your system.";
    }

    // Login/Account issues in YOUR system
    if (message.includes('login') || message.includes('account') || message.includes('password')) {
      if (isHindi) {
        return "आपके Route Rover system में login के लिए: Email और password use करें। Account नहीं है तो Register करें। Password भूल गए तो reset कर सकते हैं। JWT tokens use करता है security के लिए।";
      }
      return "For login in your Route Rover system: Use email and password. If no account, Register first. Forgot password can be reset. Uses JWT tokens for security.";
    }

    // Booking history in YOUR system
    if (message.includes('booking history') || message.includes('my bookings') || message.includes('tickets')) {
      if (isHindi) {
        return "आपके Route Rover system में Booking History: Dashboard में जाएं, Booking History section में सभी bookings देख सकते हैं। Ticket download कर सकते हैं, details देख सकते हैं, cancel भी कर सकते हैं।";
      }
      return "Booking History in your Route Rover system: Go to Dashboard, in Booking History section see all bookings. Can download tickets, view details, cancel bookings too.";
    }

    // Default response - focused on YOUR system
    if (message.includes('?')) {
      if (isHindi) {
        return "मैं आपके Route Rover system के बारे में specific जानकारी दे सकता हूं। क्या आप जानना चाहते हैं - train booking कैसे करें, tracking कैसे देखें, voice commands कैसे use करें, या कोई और feature? मैं आपके system का expert हूं।";
      }
      return "I can give specific information about your Route Rover system. What would you like to know - how to book trains, view tracking, use voice commands, or any other feature? I'm an expert on your system.";
    }

    // General conversation - always about YOUR system
    if (isHindi) {
      return "मैं आपके Route Rover system का AI assistant हूं। मैं इस system की हर चीज़ के बारे में जानता हूं - booking, tracking, voice features, payments, stations। आप क्या जानना चाहते हैं अपने system के बारे में?";
    }
    return "I'm the AI assistant for your Route Rover system. I know everything about this system - booking, tracking, voice features, payments, stations. What would you like to know about your system?";
  };

  // Check for popup notifications
  const checkForPopupNotifications = async () => {
    if (!user || !trainNumber) return;
    
    try {
      const response = await axios.get(`http://localhost:5000/api/ai/notifications?email=${user.email}&trainNumber=${trainNumber}`);
      if (response.data.success) {
        const urgentNotifications = response.data.notifications.filter(n => n.priority === 'urgent');
        if (urgentNotifications.length > 0) {
          const notification = urgentNotifications[0];
          setPopupNotification(notification);
          setShowPopupNotification(true);
          
          // Auto-hide after 10 seconds
          setTimeout(() => {
            setShowPopupNotification(false);
          }, 10000);
          
          // Show browser notification
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(notification.title, {
              body: notification.message,
              icon: '/locomotive.webp'
            });
          }
        }
      }
    } catch (error) {
      console.error('Error checking popup notifications:', error);
    }
  };

  const fetchAIGuidance = async (trainNum = trainNumber) => {
    if (!trainNum) {
      alert("Please enter a train number");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/ai/location-guidance?trainNumber=${trainNum}&language=${selectedLanguage}`);
      if (response.data.success) {
        setAiGuidance(response.data);
      }
    } catch (error) {
      console.error("Error fetching AI guidance:", error);
      alert("Error getting AI guidance. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async (trainNum = trainNumber) => {
    if (!user || !trainNum) return;

    try {
      const response = await axios.get(`http://localhost:5000/api/ai/notifications?email=${user.email}&trainNumber=${trainNum}`);
      if (response.data.success) {
        setNotifications(response.data.notifications);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const fetchJourneyInsights = async (trainNum = trainNumber) => {
    if (!trainNum) return;

    try {
      const response = await axios.get(`http://localhost:5000/api/ai/journey-insights?trainNumber=${trainNum}`);
      if (response.data.success) {
        setJourneyInsights(response.data.insights);
      }
    } catch (error) {
      console.error("Error fetching journey insights:", error);
    }
  };

  const handleTrainSubmit = (e) => {
    e.preventDefault();
    fetchAIGuidance();
    fetchNotifications();
    fetchJourneyInsights();
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 border-red-500 text-red-800';
      case 'high': return 'bg-orange-100 border-orange-500 text-orange-800';
      case 'medium': return 'bg-yellow-100 border-yellow-500 text-yellow-800';
      default: return 'bg-blue-100 border-blue-500 text-blue-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl p-10 mb-8 shadow-2xl text-center relative">
          <div className="flex items-center justify-center mb-4">
            <FaRobot className="text-6xl mr-4" />
            <h1 className="text-5xl font-bold">AI Travel Assistant</h1>
          </div>
          <p className="text-xl opacity-95">
            {selectedLanguage === 'hi-IN' ? 'आवाज़ समर्थन के साथ बुद्धिमान यात्रा मार्गदर्शन' :
             'Intelligent guidance for your train journey with voice support'}
          </p>
          
          {/* Language Selector */}
          <div className="flex justify-center gap-2 mt-4 mb-6">
            {Object.entries(languages).map(([code, lang]) => (
              <button
                key={code}
                onClick={() => handleLanguageChange(code)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all transform hover:scale-105 ${
                  selectedLanguage === code 
                    ? 'bg-white text-indigo-600' 
                    : 'bg-white bg-opacity-20 hover:bg-opacity-30'
                }`}
              >
                <span>{lang.flag}</span>
                <span>{lang.name}</span>
              </button>
            ))}
          </div>
          
          {/* Voice Controls */}
          <div className="flex justify-center gap-4">
            <button
              onClick={isListening ? stopListening : startListening}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all transform hover:scale-105 ${
                isListening 
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                  : 'bg-white bg-opacity-20 hover:bg-opacity-30'
              }`}
            >
              {isListening ? <FaMicrophoneSlash /> : <FaMicrophone />}
              {selectedLanguage === 'hi-IN' ? (isListening ? 'सुनना बंद करें' : 'आवाज़ इनपुट') :
               (isListening ? 'Stop Listening' : 'Voice Input')}
            </button>
            
            <button
              onClick={isSpeaking ? stopSpeaking : () => {
                const demoText = selectedLanguage === 'hi-IN' ? 'नमस्ते! मैं आपका AI यात्रा सहायक हूं।' :
                                selectedLanguage === 'mr-IN' ? 'नमस्कार! मी तुमचा AI प्रवास सहाय्यक आहे.' :
                                'Hello! I am your AI travel assistant.';
                speakText(demoText);
              }}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all transform hover:scale-105 ${
                isSpeaking 
                  ? 'bg-orange-500 hover:bg-orange-600 animate-pulse' 
                  : 'bg-white bg-opacity-20 hover:bg-opacity-30'
              }`}
            >
              <FaVolumeUp />
              {selectedLanguage === 'hi-IN' ? (isSpeaking ? 'बोलना बंद करें' : 'आवाज़ डेमो') :
               (isSpeaking ? 'Stop Speaking' : 'Voice Demo')}
            </button>
          </div>
        </div>

        {/* Train Input */}
        <div className="bg-white rounded-xl shadow-xl p-8 mb-8 border-2 border-indigo-200">
          <form onSubmit={handleTrainSubmit} className="space-y-4">
            <div className="flex gap-4">
              <input
                type="text"
                className="flex-1 px-6 py-4 border-2 border-indigo-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-lg"
                placeholder={
                  selectedLanguage === 'hi-IN' ? 'ट्रेन नंबर दर्ज करें (जैसे 12307)' :
                  selectedLanguage === 'mr-IN' ? 'ट्रेन नंबर प्रविष्ट करा (उदा. 12307)' :
                  'Enter Train Number (e.g., 12307)'
                }
                value={trainNumber}
                onChange={(e) => setTrainNumber(e.target.value)}
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold px-8 py-4 rounded-xl text-lg transition-all transform hover:scale-105 shadow-lg disabled:opacity-50"
              >
                {loading ? 
                  (selectedLanguage === 'hi-IN' ? '🤖 विश्लेषण...' :
                   selectedLanguage === 'mr-IN' ? '🤖 विश्लेषण...' :
                   '🤖 Analyzing...') : 
                  (selectedLanguage === 'hi-IN' ? '🔍 AI मार्गदर्शन प्राप्त करें' :
                   selectedLanguage === 'mr-IN' ? '🔍 AI मार्गदर्शन मिळवा' :
                   '🔍 Get AI Guidance')
                }
              </button>
            </div>
          </form>
        </div>

        {/* AI Guidance Results */}
        {aiGuidance && (
          <div className="bg-white rounded-xl shadow-xl mb-8 border-2 border-indigo-200">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 rounded-t-xl">
              <h3 className="text-xl font-bold flex items-center">
                <FaLightbulb className="mr-2" />
                {selectedLanguage === 'hi-IN' ? 'AI मार्गदर्शन परिणाम' : 'AI Guidance Results'}
              </h3>
            </div>
            <div className="p-6">
              {/* Primary Message */}
              <div className="mb-6">
                <h4 className="text-lg font-bold text-indigo-800 mb-2 flex items-center">
                  <FaTrain className="mr-2" />
                  {selectedLanguage === 'hi-IN' ? 'वर्तमान स्थिति' : 'Current Status'}
                </h4>
                <p className="text-gray-800 text-lg bg-indigo-50 p-4 rounded-lg">
                  {aiGuidance.aiGuidance?.primaryMessage || aiGuidance.primaryMessage}
                </p>
              </div>

              {/* Time Context */}
              {aiGuidance.aiGuidance?.timeContext && (
                <div className="mb-6">
                  <h4 className="text-lg font-bold text-indigo-800 mb-2 flex items-center">
                    <FaClock className="mr-2" />
                    {selectedLanguage === 'hi-IN' ? 'समय संदर्भ' : 'Time Context'}
                  </h4>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="font-semibold text-blue-800 mb-2">
                      {aiGuidance.aiGuidance.timeContext.period}
                    </p>
                    <p className="text-blue-700 mb-3">
                      {aiGuidance.aiGuidance.timeContext.message}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {aiGuidance.aiGuidance.timeContext.tips?.map((tip, index) => (
                        <span key={index} className="bg-blue-200 text-blue-800 px-3 py-1 rounded-full text-sm">
                          💡 {tip}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Smart Notifications */}
              {aiGuidance.aiGuidance?.smartNotifications && aiGuidance.aiGuidance.smartNotifications.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-lg font-bold text-indigo-800 mb-2 flex items-center">
                    <FaBell className="mr-2" />
                    {selectedLanguage === 'hi-IN' ? 'स्मार्ट सूचनाएं' : 'Smart Notifications'}
                  </h4>
                  <div className="space-y-3">
                    {aiGuidance.aiGuidance.smartNotifications.map((notification, index) => (
                      <div key={index} className={`p-4 rounded-lg border-l-4 ${
                        notification.priority === 'high' ? 'bg-orange-50 border-orange-500' :
                        notification.priority === 'medium' ? 'bg-yellow-50 border-yellow-500' :
                        'bg-green-50 border-green-500'
                      }`}>
                        <p className="font-semibold text-gray-800">{notification.message}</p>
                        <p className="text-sm text-gray-600 mt-1">{notification.action}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Recommendations */}
              {aiGuidance.aiGuidance?.recommendations && aiGuidance.aiGuidance.recommendations.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-lg font-bold text-indigo-800 mb-2 flex items-center">
                    <FaLightbulb className="mr-2" />
                    {selectedLanguage === 'hi-IN' ? 'AI सुझाव' : 'AI Recommendations'}
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    {aiGuidance.aiGuidance.recommendations.map((rec, index) => (
                      <div key={index} className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                        <h5 className="font-bold text-purple-800 mb-2">{rec.category}</h5>
                        <p className="text-purple-700 text-sm mb-2">{rec.suggestion}</p>
                        <div className="flex items-center">
                          <span className="text-xs text-purple-600">
                            {selectedLanguage === 'hi-IN' ? 'विश्वसनीयता' : 'Confidence'}: {rec.confidence}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Next Actions */}
              {aiGuidance.aiGuidance?.nextActions && aiGuidance.aiGuidance.nextActions.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-lg font-bold text-indigo-800 mb-2 flex items-center">
                    <FaRobot className="mr-2" />
                    {selectedLanguage === 'hi-IN' ? 'अगले कदम' : 'Next Actions'}
                  </h4>
                  <div className="space-y-3">
                    {aiGuidance.aiGuidance.nextActions.slice(0, 3).map((action, index) => (
                      <div key={index} className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <div className="flex items-start">
                          <span className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-1">
                            {action.priority}
                          </span>
                          <div>
                            <h5 className="font-bold text-green-800">{action.action}</h5>
                            <p className="text-green-700 text-sm">{action.description}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Train Info */}
              {aiGuidance.train && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h5 className="font-bold text-gray-800 mb-2">
                    {selectedLanguage === 'hi-IN' ? 'ट्रेन जानकारी' : 'Train Information'}
                  </h5>
                  <p className="text-gray-700">
                    <strong>{selectedLanguage === 'hi-IN' ? 'ट्रेन' : 'Train'}:</strong> {aiGuidance.train.name} ({aiGuidance.train.number})
                  </p>
                  <p className="text-gray-700">
                    <strong>{selectedLanguage === 'hi-IN' ? 'मार्ग' : 'Route'}:</strong> {aiGuidance.train.route}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Chat Interface - Always Visible */}
        <div className="bg-white rounded-xl shadow-xl mb-8 border-2 border-indigo-200 overflow-hidden">
          <div className="bg-indigo-600 text-white p-4">
            <h3 className="text-xl font-bold flex items-center">
              <FaRobot className="mr-2" />
              {selectedLanguage === 'hi-IN' ? 'AI चैट सहायक' :
               selectedLanguage === 'mr-IN' ? 'AI चॅट सहाय्यक' :
               'AI Chat Assistant'}
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-gray-600">
                  {selectedLanguage === 'hi-IN' ? 'अपने AI यात्रा सहायक के साथ चैट करें' :
                   selectedLanguage === 'mr-IN' ? 'तुमच्या AI प्रवास सहाय्यकाशी चॅट करा' :
                   'Chat with your AI travel assistant'}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={isListening ? stopListening : startListening}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      isListening 
                        ? 'bg-red-500 text-white animate-pulse' 
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {isListening ? <FaMicrophoneSlash /> : <FaMicrophone />}
                  </button>
                </div>
              </div>
              
              {/* Chat Messages */}
              <div className="bg-gray-50 rounded-xl p-4 h-96 overflow-y-auto">
                {chatMessages.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FaRobot className="text-4xl mx-auto mb-4 opacity-50" />
                    <p>
                      {selectedLanguage === 'hi-IN' ? 'अपने AI सहायक के साथ बातचीत शुरू करें' :
                       selectedLanguage === 'mr-IN' ? 'तुमच्या AI सहाय्यकाशी संभाषण सुरू करा' :
                       'Start a conversation with your AI assistant'}
                    </p>
                    <p className="text-sm">
                      {selectedLanguage === 'hi-IN' ? 'ट्रेन, यात्रा सुझाव के बारे में पूछें या आवाज़ इनपुट का उपयोग करें' :
                       selectedLanguage === 'mr-IN' ? 'ट्रेन, प्रवास सुझावांबद्दल विचारा किंवा आवाज इनपुट वापरा' :
                       'Ask about trains, travel tips, or use voice input'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {chatMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.sender === 'user'
                              ? 'bg-indigo-600 text-white'
                              : 'bg-white border border-gray-200 text-gray-800'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            {message.sender === 'ai' && <FaRobot className="text-indigo-600 mt-1" />}
                            {message.sender === 'user' && <FaUser className="text-white mt-1" />}
                            <div>
                              <p className="text-sm">{message.text}</p>
                              <p className="text-xs opacity-75 mt-1">
                                {message.timestamp.toLocaleTimeString()}
                                {message.isVoice && ' 🎤'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>
                )}
              </div>
              
              {/* Chat Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && chatInput.trim() && handleChatMessage(chatInput)}
                  placeholder={
                    selectedLanguage === 'hi-IN' ? 'ट्रेन, यात्रा सुझाव या कुछ भी पूछें...' :
                    selectedLanguage === 'mr-IN' ? 'ट्रेन, प्रवास सुझाव किंवा काहीही विचारा...' :
                    'Ask me about trains, travel tips, or anything...'
                  }
                  className="flex-1 px-4 py-3 border-2 border-indigo-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  onClick={() => chatInput.trim() && handleChatMessage(chatInput)}
                  disabled={!chatInput.trim()}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaPaperPlane />
                </button>
              </div>
              
              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2">
                {(selectedLanguage === 'hi-IN' ? [
                  "मेरे Route Rover system में क्या है?",
                  "Train 12307 book कैसे करूं?",
                  "मेरी train कहां है?",
                  "Payment कैसे करूं?",
                  "Voice commands कैसे use करूं?",
                  "Dashboard में क्या देख सकता हूं?",
                  "यह IRCTC से कैसे अलग है?",
                  "Login कैसे करूं?"
                ] : [
                  "What's in my Route Rover system?",
                  "How to book train 12307?",
                  "Where is my train?",
                  "How to make payment?",
                  "How to use voice commands?",
                  "What can I see in dashboard?",
                  "How is this different from IRCTC?",
                  "How to login?"
                ]).map((action) => (
                  <button
                    key={action}
                    onClick={() => handleChatMessage(action)}
                    className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-lg text-sm hover:bg-indigo-200 transition-all"
                  >
                    {action}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Popup Notification */}
        {showPopupNotification && popupNotification && (
          <div className="fixed top-4 right-4 z-50 bg-white rounded-xl shadow-2xl border-2 border-red-500 p-6 max-w-sm animate-bounce">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center">
                <span className="text-2xl mr-2">🚨</span>
                <h4 className="font-bold text-red-800">{popupNotification.title}</h4>
              </div>
              <button
                onClick={() => setShowPopupNotification(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            <p className="text-red-700 mb-4">{popupNotification.message}</p>
            {popupNotification.actions && (
              <div className="flex flex-wrap gap-2">
                {popupNotification.actions.map((action, index) => (
                  <button
                    key={index}
                    className="bg-red-100 text-red-800 px-3 py-1 rounded-lg text-sm hover:bg-red-200 transition-all"
                  >
                    {action}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Info Banner */}
        <div className="bg-indigo-100 border-l-4 border-indigo-600 rounded-lg p-6">
          <div className="flex items-start">
            <FaRobot className="text-indigo-600 text-2xl mr-4 mt-1" />
            <div>
              <h3 className="text-lg font-bold text-indigo-900 mb-2">
                {selectedLanguage === 'hi-IN' ? 'आवाज़ समर्थन के साथ AI-संचालित यात्रा बुद्धिमत्ता' :
                 'AI-Powered Travel Intelligence with Voice Support'}
              </h3>
              <p className="text-indigo-800">
                {selectedLanguage === 'hi-IN' ? 
                  'हमारा उन्नत AI सिस्टम अब आवाज़ पहचान और टेक्स्ट-टू-स्पीच क्षमताओं के साथ हिंदी और अंग्रेजी भाषाओं में उपलब्ध है।' :
                  'Our enhanced AI system now includes voice recognition and text-to-speech capabilities in multiple languages including Hindi and English.'
                }
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="bg-indigo-200 text-indigo-800 px-3 py-1 rounded-full text-sm">
                  🎤 {selectedLanguage === 'hi-IN' ? 'आवाज़ इनपुट' : 'Voice Input'}
                </span>
                <span className="bg-indigo-200 text-indigo-800 px-3 py-1 rounded-full text-sm">
                  🔊 {selectedLanguage === 'hi-IN' ? 'आवाज़ आउटपुट' : 'Voice Output'}
                </span>
                <span className="bg-indigo-200 text-indigo-800 px-3 py-1 rounded-full text-sm">
                  🌐 {selectedLanguage === 'hi-IN' ? 'द्विभाषी समर्थन' : 'Bilingual Support'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;