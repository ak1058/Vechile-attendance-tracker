import jsPDF from 'jspdf'
import { format, parseISO } from 'date-fns'

export const PDFService = {
  // Single Day Report
  generateAttendancePDF: async (attendanceData, date, vehicles) => {
    try {
      // Create PDF document
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      })

      const pageWidth = doc.internal.pageSize.width
      const margin = 20
      const contentWidth = pageWidth - (margin * 2)
      
      // Current Y position
      let currentY = 20

      // Title
      doc.setFontSize(16)
      doc.setFont('helvetica', 'bold')
      doc.text('VEHICLE ATTENDANCE REPORT', pageWidth / 2, currentY, { align: 'center' })
      currentY += 10

      // Date
      doc.setFontSize(12)
      doc.setFont('helvetica', 'normal')
      const reportDate = format(parseISO(date), 'dd MMMM yyyy')
      doc.text(`Date: ${reportDate}`, pageWidth / 2, currentY, { align: 'center' })
      currentY += 8

      // Generated time
      doc.setFontSize(10)
      const generatedAt = format(new Date(), 'dd/MM/yyyy hh:mm a')
      doc.text(`Generated: ${generatedAt}`, pageWidth / 2, currentY, { align: 'center' })
      currentY += 15

      // Summary Section
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.text('SUMMARY', margin, currentY)
      currentY += 8

      // Summary values
      doc.setFontSize(12)
      doc.setFont('helvetica', 'normal')
      
      const totalVehicles = vehicles.length
      const presentCount = attendanceData.present.length
      const absentCount = attendanceData.absent.length
      
      // Summary table
      const summaryData = [
        ['Total Vehicles:', totalVehicles.toString()],
        ['Present Vehicles:', presentCount.toString()],
        ['Absent Vehicles:', absentCount.toString()]
      ]
      
      // Draw summary table
      const cellHeight = 8
      const col1Width = 50
      const col2Width = 30
      
      summaryData.forEach((row, index) => {
        const y = currentY + (index * cellHeight)
        
        // Draw cell background for first column
        doc.setFillColor(240, 240, 240)
        doc.rect(margin, y, col1Width, cellHeight, 'F')
        
        // Draw cell border
        doc.setDrawColor(200, 200, 200)
        doc.rect(margin, y, col1Width, cellHeight)
        
        // First column text (bold)
        doc.setFont('helvetica', 'bold')
        doc.text(row[0], margin + 3, y + 5)
        
        // Draw second column
        doc.setFillColor(255, 255, 255)
        doc.rect(margin + col1Width, y, col2Width, cellHeight, 'F')
        doc.rect(margin + col1Width, y, col2Width, cellHeight)
        
        // Second column text
        doc.setFont('helvetica', 'normal')
        doc.text(row[1], margin + col1Width + 3, y + 5)
      })
      
      currentY += (summaryData.length * cellHeight) + 15

      // Attendance Table Header
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.text('ATTENDANCE DETAILS', margin, currentY)
      currentY += 8

      // Table headers
      doc.setFillColor(41, 128, 185)
      doc.setDrawColor(41, 128, 185)
      doc.rect(margin, currentY, contentWidth, 10, 'F')
      
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      
      // Column widths
      const srNoWidth = 20
      const vehicleWidth = 70
      const statusWidth = contentWidth - srNoWidth - vehicleWidth
      
      // Header texts
      doc.text('Sr.No', margin + 3, currentY + 7)
      doc.text('Vehicle No', margin + srNoWidth + 3, currentY + 7)
      doc.text('Attendance', margin + srNoWidth + vehicleWidth + 3, currentY + 7)
      
      currentY += 10
      doc.setTextColor(0, 0, 0)

      // Combine all vehicles with their status
      const allVehicles = []
      
      // Add present vehicles first
      attendanceData.present.forEach((vehicle, index) => {
        allVehicles.push({
          srNo: index + 1,
          vehicleNo: vehicle,
          status: 'Present'
        })
      })
      
      // Add absent vehicles
      attendanceData.absent.forEach((vehicle, index) => {
        allVehicles.push({
          srNo: allVehicles.length + 1,
          vehicleNo: vehicle,
          status: 'Absent'
        })
      })
      
      // Add pending vehicles (if any)
      const pendingVehicles = vehicles.filter(v => 
        !attendanceData.present.includes(v) && 
        !attendanceData.absent.includes(v)
      )
      
      pendingVehicles.forEach((vehicle, index) => {
        allVehicles.push({
          srNo: allVehicles.length + 1,
          vehicleNo: vehicle,
          status: 'Not Marked'
        })
      })

      // Draw table rows
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      
      const rowHeight = 8
      let pageNumber = 1
      
      allVehicles.forEach((vehicle, index) => {
        // Check if we need a new page (leave room for footer)
        if (currentY > doc.internal.pageSize.height - 20) {
          doc.addPage()
          currentY = 20
          pageNumber++
          
          // Redraw table header on new page
          doc.setFillColor(41, 128, 185)
          doc.setDrawColor(41, 128, 185)
          doc.rect(margin, currentY, contentWidth, 10, 'F')
          
          doc.setTextColor(255, 255, 255)
          doc.setFontSize(11)
          doc.setFont('helvetica', 'bold')
          doc.text('Sr.No', margin + 3, currentY + 7)
          doc.text('Vehicle No', margin + srNoWidth + 3, currentY + 7)
          doc.text('Attendance', margin + srNoWidth + vehicleWidth + 3, currentY + 7)
          
          currentY += 10
          doc.setTextColor(0, 0, 0)
          doc.setFontSize(10)
          doc.setFont('helvetica', 'normal')
        }
        
        // Alternate row colors
        if (index % 2 === 0) {
          doc.setFillColor(250, 250, 250)
        } else {
          doc.setFillColor(255, 255, 255)
        }
        
        // Draw row background
        doc.rect(margin, currentY, contentWidth, rowHeight, 'F')
        
        // Draw borders
        doc.setDrawColor(220, 220, 220)
        doc.line(margin, currentY, margin + contentWidth, currentY) // top
        doc.line(margin, currentY + rowHeight, margin + contentWidth, currentY + rowHeight) // bottom
        
        // Draw vertical lines
        doc.line(margin + srNoWidth, currentY, margin + srNoWidth, currentY + rowHeight)
        doc.line(margin + srNoWidth + vehicleWidth, currentY, margin + srNoWidth + vehicleWidth, currentY + rowHeight)
        
        // Sr.No
        doc.text(vehicle.srNo.toString(), margin + 3, currentY + 5)
        
        // Vehicle Number
        doc.text(vehicle.vehicleNo, margin + srNoWidth + 3, currentY + 5)
        
        // Status with color
        if (vehicle.status === 'Present') {
          doc.setTextColor(0, 128, 0) // Green
        } else if (vehicle.status === 'Absent') {
          doc.setTextColor(255, 0, 0) // Red
        } else {
          doc.setTextColor(128, 128, 128) // Gray
        }
        
        doc.text(vehicle.status, margin + srNoWidth + vehicleWidth + 3, currentY + 5)
        
        // Reset text color
        doc.setTextColor(0, 0, 0)
        
        currentY += rowHeight
      })

      // Draw outer border for table
      doc.setDrawColor(150, 150, 150)
      const tableStartY = currentY - (allVehicles.length * rowHeight)
      doc.rect(margin, tableStartY, contentWidth, allVehicles.length * rowHeight)

      // Footer with page numbers
      const totalPages = doc.internal.getNumberOfPages()
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i)
        doc.setFontSize(9)
        doc.setTextColor(100, 100, 100)
        doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, doc.internal.pageSize.height - 10, { align: 'right' })
      }

      // Convert to blob
      const pdfBlob = doc.output('blob')
      return pdfBlob
      
    } catch (error) {
      console.error('Error generating PDF:', error)
      throw error
    }
  },

  // Monthly Report
   // Monthly Report with Grid Format
  generateMonthlyPDF: async (month, vehicles) => {
    try {
      // Create PDF document - landscape for wide table
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      })

      const pageWidth = doc.internal.pageSize.width
      const pageHeight = doc.internal.pageSize.height
      const margin = 15
      const contentWidth = pageWidth - (margin * 2)
      
      // Current Y position
      let currentY = 20

      // Title
      doc.setFontSize(16)
      doc.setFont('helvetica', 'bold')
      const monthName = format(parseISO(month + '-01'), 'MMMM yyyy')
      doc.text(`MONTHLY ATTENDANCE REPORT - ${monthName.toUpperCase()}`, 
        pageWidth / 2, currentY, { align: 'center' })
      currentY += 8

      // Generated time
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      const generatedAt = format(new Date(), 'dd/MM/yyyy hh:mm a')
      doc.text(`Generated: ${generatedAt}`, pageWidth / 2, currentY, { align: 'center' })
      currentY += 15

      // Get all days in the month
      const startDate = startOfMonth(parseISO(month + '-01'))
      const endDate = endOfMonth(parseISO(month + '-01'))
      const daysInMonth = eachDayOfInterval({ start: startDate, end: endDate })
      const totalDays = daysInMonth.length

      // Summary Section
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.text('SUMMARY', margin, currentY)
      currentY += 8

      // Summary values
      doc.setFontSize(11)
      doc.setFont('helvetica', 'normal')
      
      const summaryData = [
        ['Total Vehicles:', vehicles.length.toString()],
        ['Month:', monthName],
        ['Total Days:', totalDays.toString()]
      ]
      
      // Draw summary table
      const cellHeight = 7
      const col1Width = 40
      const col2Width = 60
      
      summaryData.forEach((row, index) => {
        const y = currentY + (index * cellHeight)
        
        // Draw cell background for first column
        doc.setFillColor(240, 240, 240)
        doc.rect(margin, y, col1Width, cellHeight, 'F')
        
        // Draw cell border
        doc.setDrawColor(200, 200, 200)
        doc.rect(margin, y, col1Width, cellHeight)
        
        // First column text (bold)
        doc.setFont('helvetica', 'bold')
        doc.text(row[0], margin + 3, y + 5)
        
        // Draw second column
        doc.setFillColor(255, 255, 255)
        doc.rect(margin + col1Width, y, col2Width, cellHeight, 'F')
        doc.rect(margin + col1Width, y, col2Width, cellHeight)
        
        // Second column text
        doc.setFont('helvetica', 'normal')
        doc.text(row[1], margin + col1Width + 3, y + 5)
      })
      
      currentY += (summaryData.length * cellHeight) + 10

      // ATTENDANCE GRID HEADER
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.text('DAILY ATTENDANCE GRID', margin, currentY)
      currentY += 8

      // Calculate column widths
      const srNoWidth = 15
      const vehicleWidth = 40
      const dayColumnWidth = 6 // Small width for day columns
      const totalGridWidth = contentWidth - srNoWidth - vehicleWidth
      const maxDaysPerPage = Math.floor(totalGridWidth / dayColumnWidth)
      
      // Get attendance data for each day
      let vehicleAttendance = {}
      
      // Initialize with all vehicles
      vehicles.forEach(vehicle => {
        vehicleAttendance[vehicle] = Array(totalDays).fill('')
      })
      
      // We'll fetch attendance data day by day
      // For now, we'll create sample data. In production, fetch from Supabase
      for (let dayIndex = 0; dayIndex < daysInMonth.length; dayIndex++) {
        const day = daysInMonth[dayIndex]
        const dayStr = format(day, 'yyyy-MM-dd')
        
        // In real app: const dayAttendance = await AttendanceService.getAttendanceByDate(dayStr)
        // For now, create sample data
        vehicles.forEach((vehicle, index) => {
          // Sample: 80% present, 20% absent
          const isPresent = Math.random() > 0.2
          vehicleAttendance[vehicle][dayIndex] = isPresent ? 'P' : 'A'
        })
      }

      // We need to split the month into multiple pages if too many days
      let currentDayIndex = 0
      let pageNumber = 1
      
      while (currentDayIndex < totalDays) {
        if (pageNumber > 1) {
          doc.addPage()
          currentY = 20
          pageNumber++
        }
        
        const daysOnThisPage = Math.min(maxDaysPerPage, totalDays - currentDayIndex)
        
        // TABLE HEADER
        doc.setFillColor(41, 128, 185)
        doc.setDrawColor(41, 128, 185)
        const headerHeight = 10
        doc.rect(margin, currentY, contentWidth, headerHeight, 'F')
        
        doc.setTextColor(255, 255, 255)
        doc.setFontSize(9)
        doc.setFont('helvetica', 'bold')
        
        // Sr.No header
        doc.text('Sr.No', margin + 3, currentY + 7)
        
        // Vehicle No header
        doc.text('Vehicle No', margin + srNoWidth + 3, currentY + 7)
        
        // Day number headers
        for (let i = 0; i < daysOnThisPage; i++) {
          const dayNumber = currentDayIndex + i + 1
          const x = margin + srNoWidth + vehicleWidth + (i * dayColumnWidth) + 2
          doc.text(dayNumber.toString(), x, currentY + 7)
        }
        
        currentY += headerHeight
        doc.setTextColor(0, 0, 0)
        
        // TABLE ROWS
        doc.setFontSize(8)
        doc.setFont('helvetica', 'normal')
        const rowHeight = 6
        
        vehicles.forEach((vehicle, vehicleIndex) => {
          // Check if we need new page for rows
          if (currentY > pageHeight - 20) {
            doc.addPage()
            currentY = 20
            pageNumber++
            
            // Redraw header
            doc.setFillColor(41, 128, 185)
            doc.setDrawColor(41, 128, 185)
            doc.rect(margin, currentY, contentWidth, headerHeight, 'F')
            
            doc.setTextColor(255, 255, 255)
            doc.setFontSize(9)
            doc.setFont('helvetica', 'bold')
            doc.text('Sr.No', margin + 3, currentY + 7)
            doc.text('Vehicle No', margin + srNoWidth + 3, currentY + 7)
            
            for (let i = 0; i < daysOnThisPage; i++) {
              const dayNumber = currentDayIndex + i + 1
              const x = margin + srNoWidth + vehicleWidth + (i * dayColumnWidth) + 2
              doc.text(dayNumber.toString(), x, currentY + 7)
            }
            
            currentY += headerHeight
            doc.setTextColor(0, 0, 0)
            doc.setFontSize(8)
            doc.setFont('helvetica', 'normal')
          }
          
          // Alternate row colors
          if (vehicleIndex % 2 === 0) {
            doc.setFillColor(250, 250, 250)
          } else {
            doc.setFillColor(255, 255, 255)
          }
          
          // Draw row background
          doc.rect(margin, currentY, contentWidth, rowHeight, 'F')
          
          // Draw borders
          doc.setDrawColor(220, 220, 220)
          doc.line(margin, currentY, margin + contentWidth, currentY)
          doc.line(margin, currentY + rowHeight, margin + contentWidth, currentY + rowHeight)
          
          // Sr.No
          doc.text((vehicleIndex + 1).toString(), margin + 3, currentY + 4)
          
          // Draw vertical line after Sr.No
          doc.line(margin + srNoWidth, currentY, margin + srNoWidth, currentY + rowHeight)
          
          // Vehicle Number (truncate if too long)
          const displayVehicle = vehicle.length > 10 ? vehicle.substring(0, 10) + '...' : vehicle
          doc.text(displayVehicle, margin + srNoWidth + 3, currentY + 4)
          
          // Draw vertical line after Vehicle No
          doc.line(margin + srNoWidth + vehicleWidth, currentY, margin + srNoWidth + vehicleWidth, currentY + rowHeight)
          
          // Daily attendance (P/A)
          for (let i = 0; i < daysOnThisPage; i++) {
            const dayIndex = currentDayIndex + i
            const attendance = vehicleAttendance[vehicle][dayIndex]
            const x = margin + srNoWidth + vehicleWidth + (i * dayColumnWidth) + 2
            const y = currentY + 4
            
            // Color coding
            if (attendance === 'P') {
              doc.setTextColor(0, 128, 0) // Green for Present
            } else if (attendance === 'A') {
              doc.setTextColor(255, 0, 0) // Red for Absent
            } else {
              doc.setTextColor(128, 128, 128) // Gray for empty
            }
            
            doc.text(attendance || '-', x, y)
            
            // Draw vertical line between days
            if (i < daysOnThisPage - 1) {
              doc.setDrawColor(220, 220, 220)
              doc.line(x + dayColumnWidth - 1, currentY, x + dayColumnWidth - 1, currentY + rowHeight)
            }
            
            // Reset text color
            doc.setTextColor(0, 0, 0)
          }
          
          currentY += rowHeight
        })
        
        // Draw outer border for this page's table
        doc.setDrawColor(150, 150, 150)
        const tableStartY = currentY - (vehicles.length * rowHeight)
        doc.rect(margin, tableStartY, contentWidth, vehicles.length * rowHeight)
        
        currentDayIndex += daysOnThisPage
      }

      // Draw legend at the bottom
      const legendY = pageHeight - 15
      doc.setFontSize(8)
      doc.setFont('helvetica', 'bold')
      doc.text('Legend:', margin, legendY)
      
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 128, 0)
      doc.text('P = Present', margin + 25, legendY)
      
      doc.setTextColor(255, 0, 0)
      doc.text('A = Absent', margin + 60, legendY)
      
      doc.setTextColor(128, 128, 128)
      doc.text('- = Not Marked', margin + 95, legendY)
      
      doc.setTextColor(0, 0, 0)

      // Page numbers
      const totalPages = doc.internal.getNumberOfPages()
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i)
        doc.setFontSize(8)
        doc.setTextColor(100, 100, 100)
        doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 10, { align: 'right' })
      }

      return doc.output('blob')
      
    } catch (error) {
      console.error('Error generating monthly PDF:', error)
      throw error
    }
  },

  // Download PDF helper
  downloadPDF: (pdfBlob, filename) => {
    const url = URL.createObjectURL(pdfBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }
}