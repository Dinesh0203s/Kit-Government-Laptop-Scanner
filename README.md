# 🚀 Laptop Scanner Pro

A modern Next.js application for scanning and tracking government laptops with barcode/QR code scanning capabilities.

## ✨ Features

- 📱 **Dual Barcode Scanner**: Scan Serial Number and ELCOT Number using camera or manual input
- 💾 **Database Storage**: Store scanned data in Neon PostgreSQL database
- 📊 **Excel Export**: Generate comprehensive reports in Excel format
- 🎨 **Modern UI**: Beautiful glassmorphism design with animations
- ⚡ **Real-time Validation**: Duplicate detection and instant feedback

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with TypeScript
- **Database**: Prisma + Neon PostgreSQL
- **Scanner**: html5-qrcode
- **UI**: Framer Motion + Lucide Icons
- **Export**: ExcelJS

## 📦 Installation

```bash
npm install
```

## 🔐 Environment Setup

1. Create a free database at [neon.tech](https://neon.tech)
2. Copy your connection string
3. Update `.env` file:

```env
DATABASE_URL="your-neon-connection-string-here"
```

## 🗄️ Database Setup

Push the schema to your database:

```bash
npx prisma db push
npx prisma generate
```

## 🚀 Development

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📱 Usage

1. **Scan Serial Number**: Click the scan button or type manually
2. **Scan ELCOT Number**: Click the scan button or type manually  
3. **Save Entry**: Click "Save Entry" to store in database
4. **Export Report**: Click "Export Report" to download Excel file

## 🎯 Features Details

### Barcode Scanner
- Uses device camera for scanning QR codes/barcodes
- Auto-fills input fields after successful scan
- Supports manual input as fallback

### Database
- Stores laptop Serial Number and ELCOT Number
- Automatic duplicate detection
- Timestamp tracking for each entry

### Excel Reports
- Download all scanned laptops
- Formatted with headers and styling
- Includes timestamp for each scan

## 🔒 Security

- Unique constraints on Serial Number and ELCOT Number
- Database validation
- Error handling and user feedback

## 📄 License

MIT
