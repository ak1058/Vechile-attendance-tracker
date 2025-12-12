import { useEffect, useState } from 'react'

const SplashScreen = () => {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 4
      })
    }, 100)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-r from-blue-600 to-blue-800">
      <div className="text-center">
        {/* Animated Vehicle Icon */}
        <div className="relative mb-8">
          <div className="w-24 h-16 bg-blue-400 rounded-lg mx-auto mb-2 relative">
            {/* Vehicle Body */}
            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-20 h-4 bg-blue-300 rounded-t-lg"></div>
            {/* Wheels */}
            <div className="absolute -bottom-2 left-4 w-6 h-6 bg-gray-800 rounded-full"></div>
            <div className="absolute -bottom-2 right-4 w-6 h-6 bg-gray-800 rounded-full"></div>
          </div>
          
          {/* Animated moving effect */}
          <div className="absolute top-1/2 left-0 w-full h-1">
            <div 
              className="absolute h-1 bg-yellow-400 animate-move"
              style={{
                width: '30%',
                animation: 'move 1.5s linear infinite'
              }}
            ></div>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl font-bold text-white mb-2 animate-pulse">
          Vehicle Attendance Tracker
        </h1>
        
        {/* Subtitle */}
        <p className="text-blue-200 text-lg mb-8">
          Loading your vehicle database...
        </p>

        {/* Progress Bar */}
        <div className="w-64 mx-auto mb-6">
          <div className="h-2 bg-blue-400 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="text-blue-200 text-sm mt-2">
            {progress}% loaded
          </div>
        </div>

        {/* Loading Dots */}
        <div className="flex justify-center space-x-2">
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>

      <style jsx>{`
        @keyframes move {
          0% { left: -30%; }
          100% { left: 100%; }
        }
      `}</style>
    </div>
  )
}

export default SplashScreen