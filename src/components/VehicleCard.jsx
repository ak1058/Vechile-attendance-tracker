const VehicleCard = ({ vehicleNumber, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-md p-4 border border-gray-100 hover:shadow-lg hover:border-blue-200 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
    >
      <div className="flex items-center justify-center mb-2">
        <div className="text-blue-600">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>
      <div className="text-center">
        <div className="font-semibold text-gray-800 text-sm break-all">
          {vehicleNumber}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          Tap to mark
        </div>
      </div>
    </div>
  )
}

export default VehicleCard