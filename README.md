````markdown
# IPFS File Uploader

A modern, full-stack application for uploading files to IPFS (InterPlanetary File System) with a beautiful React frontend and robust Node.js backend. Supports multiple storage providers with automatic fallback.

## 🌟 Features

- **Dual Storage Support**: Upload to Pinata or Thirdweb IPFS storage
- **Drag & Drop Interface**: Modern, intuitive file upload experience
- **Real-time Progress Tracking**: Visual upload progress with percentage
- **Permanent Links**: Generate immutable IPFS URLs for your files
- **Upload History**: Local storage of recent uploads with copy functionality
- **Theme Support**: Dark/Light mode with system preference detection
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Advanced Error Handling**: Comprehensive error messages and retry logic

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ installed
- npm or yarn package manager
- IPFS storage account (Pinata or Thirdweb)

### Installation & Setup

```bash
# 1. Clone the repository
git clone <repository-url>
cd filetoipfs

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install

# 4. Set up environment variables (backend/.env)
cat > backend/.env << EOF
PORT=3000
PINATA_JWT=your_pinata_jwt_here
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key
NODE_ENV=development
EOF

# 5. Start the application
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend (new terminal)
cd frontend
npm run dev
```
````

Visit `http://localhost:5173` to use the application.

## 🔧 API Endpoints

### Upload File

```http
POST /api/upload
Content-Type: multipart/form-data
```

**Response:**

```json
{
  "status": "success",
  "data": {
    "ipfsUrl": "https://gateway.pinata.cloud/ipfs/Qm...",
    "ipfsHash": "Qm...",
    "fileName": "example.pdf",
    "size": 1024000,
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

### Test Connection

```http
GET /api/pinata-test
```

## 🏗️ Project Structure

```
filetoipfs/
├── backend/
│   ├── server.js
│   ├── utils/
│   │   └── pinataService.js
│   ├── uploads/
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── hooks/
    │   ├── contexts/
    │   ├── utils/
    │   └── styles/
    └── package.json
```

## 💾 Storage Providers

### Pinata (Recommended)

- **Free Tier**: 1GB storage, 100 files
- **File Limit**: 100MB per file
- **Get API Keys**: https://pinata.cloud

### Thirdweb Storage

- **Free Tier**: Generous limits
- **Get API Keys**: https://thirdweb.com

## 🔒 Environment Configuration

Create `backend/.env` file:

```env
PORT=3000
PINATA_JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
PINATA_API_KEY=your_pinata_api_key_here
PINATA_SECRET_KEY=your_pinata_secret_key_here
NODE_ENV=development
```

## 🎨 Frontend Components

```jsx
// Main components structure
import IPFSUploader from "./components/IPFSUploader";
import UploadArea from "./components/UploadArea";
import ResultsSection from "./components/ResultsSection";
import UploadHistory from "./components/UploadHistory";
```

## 🚀 Deployment

### Backend (Render/Railway)

```bash
# Set environment variables in your hosting platform
# Deploy from backend directory
```

### Frontend (Netlify/Vercel)

```bash
cd frontend
npm run build
# Deploy dist folder
```

## 🐛 Troubleshooting

### Common Issues

1. **Upload Fails with 402 Error**

   ```bash
   # Check Pinata account limits at https://pinata.cloud
   # Switch providers in the app interface
   ```

2. **CORS Errors**

   ```javascript
   // Ensure backend has proper CORS configuration
   app.use(
     cors({
       origin: ["http://localhost:5173", "your-production-domain.com"],
       credentials: true,
     }),
   );
   ```

3. **File Size Limits**
   - Pinata: 100MB maximum per file
   - Split larger files or use alternative storage

### Debug Mode

```bash
# Enable detailed logging
NODE_ENV=development npm run dev
```

## 📋 Available Scripts

### Backend

```bash
npm run dev      # Development mode with hot reload
npm start        # Production mode
npm test         # Run tests
```

### Frontend

```bash
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Preview production build
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/AmazingFeature`
3. Commit changes: `git commit -m 'Add AmazingFeature'`
4. Push to branch: `git push origin feature/AmazingFeature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🔗 Useful Links

- [IPFS Documentation](https://docs.ipfs.io/)
- [Pinata API Docs](https://docs.pinata.cloud/)
- [Thirdweb Storage](https://portal.thirdweb.com/storage)
- [React Documentation](https://reactjs.org/docs)
- [node.js Documentation](https://nodejs.org/docs)

## 🙏 Acknowledgments

- IPFS community for decentralized storage infrastructure
- Pinata for reliable IPFS pinning services
- Thirdweb for developer tools and storage solutions

---

**Note**: For production use, ensure proper error handling, security measures, and consider using paid IPFS services for reliable file storage.

```

LEGAL DISCLAIMER AND TERMS OF SERVICE

Last Updated: [Current Date]

IMPORTANT LEGAL NOTICE
1. ACCEPTANCE OF TERMS
By accessing and using this IPFS File Uploader service (the "Service"), you acknowledge that you have read, understood, and agree to be bound by these Terms of Service. If you do not agree to these terms, you must immediately cease using the Service.

2. SERVICE DESCRIPTION
This Service provides technical infrastructure for uploading digital files to the InterPlanetary File System (IPFS), a decentralized peer-to-peer network. We act as an intermediary providing access to IPFS infrastructure but do not host, store, or control the content uploaded through our Service.

3. INTELLECTUAL PROPERTY RIGHTS
3.1 User Content Ownership
You retain all intellectual property rights in the content you upload. However, by using this Service, you understand and acknowledge that:

Files uploaded to IPFS become part of a public, decentralized network

Content may be accessible to anyone with the IPFS hash or link

Once uploaded, content cannot be deleted or removed from the IPFS network

Other nodes on the IPFS network may replicate and store your content indefinitely

3.2 Copyright Compliance
You represent and warrant that:

You are the sole owner of all intellectual property rights in the content you upload, OR

You have obtained all necessary licenses, permissions, and authorizations from the rightful owners

The content does not infringe upon any third-party intellectual property rights

Penalties for Copyright Infringement: Willful copyright infringement may result in statutory damages of up to $150,000 per work infringed and may involve criminal prosecution.

4. PROHIBITED CONTENT
You expressly agree NOT to upload, store, or distribute any content that:

4.1 Illegal Content
Material that violates any applicable local, state, national, or international law

Content related to illegal activities, including but not limited to fraud, money laundering, or terrorist activities

Material that constitutes or encourages criminal offenses

4.2 Harmful or Dangerous Content
Malware, viruses, Trojan horses, or other destructive code

Content designed to disrupt, damage, or limit the functionality of any software or hardware

Material that poses a risk to public safety or national security

4.3 Infringing Content
Copyrighted material without explicit permission from the rights holder

Trademarked content without authorization

Patented inventions or trade secrets

Content that violates privacy rights, publicity rights, or other personal rights

4.4 Offensive Content
Obscene, pornographic, or sexually explicit material (unless explicitly permitted)

Hate speech, harassment, or content that promotes violence against individuals or groups

Defamatory, libelous, or threatening material

5. NO TAKEDOWN MECHANISM
You acknowledge and agree that:

IPFS is a permanent, immutable storage system

THERE IS NO TAKEDOWN MECHANISM

Once content is uploaded, it cannot be deleted or removed

Content may persist indefinitely on the IPFS network

We have no technical ability to remove content from IPFS

6. LEGAL RESPONSIBILITY AND INDEMNIFICATION
6.1 User Responsibility
You assume full and sole responsibility for:

Ensuring you have all necessary rights to upload and distribute the content

The legality, reliability, and appropriateness of the content you upload

Any legal consequences arising from your use of the Service

6.2 Indemnification
You agree to indemnify, defend, and hold harmless the Service providers, their affiliates, officers, directors, employees, and agents from and against any and all claims, damages, obligations, losses, liabilities, costs, debts, and expenses (including reasonable attorneys' fees) arising from:

Your use of and access to the Service

Your violation of any term of these Terms of Service

Your violation of any third-party right, including without limitation any copyright, property, or privacy right

Any claim that your content caused damage to a third party

7. SERVICE PROVIDER LIMITATION OF LIABILITY
7.1 No Warranty
The Service is provided "AS IS" and "AS AVAILABLE" without warranties of any kind, either express or implied, including but not limited to implied warranties of merchantability, fitness for a particular purpose, or non-infringement.

7.2 Limitation of Liability
To the maximum extent permitted by law, the Service providers shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from:

Your access to or use of or inability to access or use the Service

Any conduct or content of any third party on the Service

Any content obtained from the Service

Unauthorized access, use, or alteration of your transmissions or content

8. DMCA COMPLIANCE
While we cannot remove content from IPFS, we comply with the Digital Millennium Copyright Act (DMCA). Rights holders may submit takedown notices to our designated agent, though we can only block access through our specific gateway, not remove content from the IPFS network.

Designated Copyright Agent:
[Your Contact Information for DMCA Notices]

9. GOVERNING LAW AND JURISDICTION
These Terms shall be governed by and construed in accordance with the laws of [Your Country/State], without regard to its conflict of law provisions. Any legal action or proceeding arising under these Terms will be brought exclusively in the courts located in [Your Jurisdiction].

10. MODIFICATIONS TO TERMS
We reserve the right to modify these terms at any time. We will provide notice of material changes to the terms through the Service. Continued use of the Service after such changes constitutes acceptance of the new terms.

11. SEVERABILITY
If any provision of these Terms is held to be invalid or unenforceable by a court, the remaining provisions of these Terms will remain in effect.

USER ACKNOWLEDGEMENT
By using this Service, you affirm under penalty of perjury that:

✅ I have read and understood these Terms of Service

✅ I own the copyright to all content I upload OR have obtained necessary permissions

✅ I understand that uploaded content becomes permanently accessible on IPFS

✅ I acknowledge there is no takedown mechanism for IPFS content

✅ I accept full legal responsibility for the content I upload

✅ I will not upload illegal, infringing, or harmful content

✅ I understand that copyright infringement may result in severe penalties

This is a legally binding agreement. If you do not understand these terms, consult with a legal professional before using the Service.
```
