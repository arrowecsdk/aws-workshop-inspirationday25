# Lab 5 - Build Container on EC2

In this lab we will create an EC2 instance, install Docker, and build a container image for our note app.

## Create VPC and Subnet (if needed)

If you don't already have a VPC with a public subnet, follow these steps. Otherwise, skip to **Create Security Group**.

Go to: __VPC__

Click: __Create VPC__

VPC settings: __VPC and more__

Name tag auto-generation: __noteapp__

IPv4 CIDR block: __10.0.0.0/16__

Number of Availability Zones: __1__

Number of public subnets: __1__

Number of private subnets: __0__

NAT gateways: __None__

VPC endpoints: __None__

Click: __Create VPC__

Wait for the VPC to be created

## Create Security Group

Go to: __EC2__

In the left menu, click: __Security Groups__ (under Network & Security)

Click: __Create security group__

Security group name: __noteapp-ec2-sg__

Description: __Security group for noteapp EC2 instance__

VPC: Select your VPC (or __noteapp-vpc__ if you created it above)

### Inbound rules

Click: __Add rule__

Type: __SSH__

Source type: __My IP__ (or __Anywhere-IPv4__ if you have dynamic IP)

Click: __Create security group__

## Create EC2 Instance

Go to: __EC2__

Click: __Launch instance__

### Instance settings

Name: __noteapp-builder__

Application and OS Images (Amazon Machine Image):

Select: __Amazon Linux 2023 AMI__

Instance type: __t3.micro__

Key pair (login):

If you don't have a key pair:
- Click: __Create new key pair__
- Key pair name: __noteapp-key__
- Key pair type: __RSA__
- Private key file format: __.pem__ (for Mac/Linux) or __.ppk__ (for Windows/PuTTY)
- Click: __Create key pair__
- Save the downloaded file in a safe location

Otherwise: Select your existing key pair

### Network settings

Click: __Edit__

VPC: Select your VPC (or __noteapp-vpc__)

Subnet: Select a public subnet

Auto-assign public IP: __Enable__

Firewall (security groups): __Select existing security group__

Security groups: __noteapp-ec2-sg__

### Storage

Keep default: __8 GiB gp3__

Click: __Launch instance__

Wait for the instance state to be __Running__

Select your instance and note the __Public IPv4 address__

## Connect to EC2 Instance

Open a terminal on your local machine

If you're on Mac/Linux, set permissions on your key file:

```bash
chmod 400 ~/Downloads/noteapp-key.pem
```

Connect via SSH (replace PUBLIC_IP with your instance's public IP):

```bash
ssh -i ~/Downloads/noteapp-key.pem ec2-user@PUBLIC_IP
```

Type __yes__ when asked about authenticity of host

## Install Docker

Once connected to your EC2 instance, run these commands:

```bash
# Update system packages
sudo yum update -y

# Install Docker
sudo yum install docker -y

# Start Docker service
sudo systemctl start docker

# Enable Docker to start on boot
sudo systemctl enable docker

# Add ec2-user to docker group (so you don't need sudo)
sudo usermod -aG docker ec2-user

# Apply group changes
newgrp docker

# Verify Docker installation
docker --version
```

## Install Git

```bash
sudo yum install git -y
```

## Clone the Repository

You need to get the noteapp code onto the EC2 instance. You have two options:

### Option 1: If code is in a Git repository

```bash
# Clone your repository
git clone YOUR_REPOSITORY_URL
cd YOUR_REPOSITORY_NAME/noteapp
```

### Option 2: Manual file creation

Create the application files manually:

```bash
# Create directory structure
mkdir -p noteapp/public
cd noteapp

# Create package.json
cat > package.json << 'EOF'
{
  "name": "noteapp",
  "version": "1.0.0",
  "description": "Simple Note App with AWS Backend",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^4.18.2"
  }
}
EOF

# Create server.js
cat > server.js << 'EOF'
// server.js
const express = require('express');

const app = express();

// Serve config endpoint with API URL from environment variable
app.get('/config.js', (req, res) => {
    const apiUrl = process.env.API_GATEWAY_URL || 'https://YOUR_API_GATEWAY_URL.execute-api.eu-north-1.amazonaws.com';
    res.setHeader('Content-Type', 'application/javascript');
    res.send(`window.API_CONFIG = { API_URL: '${apiUrl}' };`);
});

// Serve static files from 'public' directory
app.use(express.static('public'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
EOF

# Create Dockerfile
cat > Dockerfile << 'EOF'
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy application files
COPY . .

# Expose port
EXPOSE 3000

# Start the application
CMD ["node", "server.js"]
EOF

# Create .dockerignore
cat > .dockerignore << 'EOF'
node_modules
npm-debug.log
.git
.gitignore
README.md
EOF
```

Now create the index.html file (this is long, so follow carefully):

```bash
cat > public/index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Note App</title>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.2/css/bootstrap.min.css" rel="stylesheet">
    <script src="/config.js"></script>
</head>

<body>
    <div class="container mt-5">
        <h1>Simple Note App</h1>

        <!-- Add Note Form -->
        <div class="row mb-4">
            <div class="col">
                <div class="input-group">
                    <input type="text" id="newNote" class="form-control" placeholder="Enter new note">
                    <button class="btn btn-primary" id="addNoteBtn">Add Note</button>
                </div>
            </div>
        </div>

        <!-- Notes List -->
        <div class="row">
            <div class="col">
                <ul id="notesList" class="list-group">
                    <!-- Notes will be populated here -->
                </ul>
            </div>
        </div>
    </div>

    <script>
        // API Gateway URL is loaded from /config.js via environment variable
        const API_URL = window.API_CONFIG ? window.API_CONFIG.API_URL : 'https://YOUR_API_GATEWAY_URL.execute-api.eu-north-1.amazonaws.com';

        // Load notes when page loads
        window.onload = loadNotes;

        async function loadNotes() {
            try {
                const response = await fetch(`${API_URL}/notes`);
                const notes = await response.json();
                const notesList = document.getElementById('notesList');
                notesList.innerHTML = '';
                notes.forEach(note => addNoteToList(note));
            } catch (error) {
                console.error('Error loading notes:', error);
                alert('Error loading notes');
            }
        }

        function addNoteToList(note) {
            const notesList = document.getElementById('notesList');
            const li = document.createElement('li');
            li.className = 'list-group-item d-flex justify-content-between align-items-center';
            li.id = note.id;

            const content = document.createElement('span');
            content.textContent = note.content;
            content.style.cursor = 'pointer';

            content.onclick = function () {
                const input = document.createElement('input');
                input.type = 'text';
                input.value = content.textContent;
                input.className = 'form-control';

                input.onblur = async function () {
                    const newContent = input.value;
                    try {
                        const response = await fetch(`${API_URL}/notes/${note.id}`, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ content: newContent })
                        });
                        if (response.ok) {
                            content.textContent = newContent;
                            li.replaceChild(content, input);
                        }
                    } catch (error) {
                        alert('Error updating note');
                        li.replaceChild(content, input);
                    }
                };

                li.replaceChild(input, content);
                input.focus();
            };

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn btn-danger btn-sm';
            deleteBtn.textContent = 'Delete';
            deleteBtn.onclick = async () => {
                try {
                    const response = await fetch(`${API_URL}/notes/${note.id}`, {
                        method: 'DELETE'
                    });
                    if (response.ok) {
                        li.remove();
                    }
                } catch (error) {
                    alert('Error deleting note');
                }
            };

            li.appendChild(content);
            li.appendChild(deleteBtn);
            notesList.appendChild(li);
        }

        document.getElementById('addNoteBtn').onclick = async function () {
            const input = document.getElementById('newNote');
            const content = input.value.trim();

            if (!content) return;

            try {
                const response = await fetch(`${API_URL}/notes`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ content })
                });

                const note = await response.json();
                addNoteToList(note);
                input.value = '';
            } catch (error) {
                console.error('Error adding note:', error);
                alert('Error adding note');
            }
        };
    </script>
</body>

</html>
EOF
```

## Build Docker Image

Make sure you're in the `noteapp` directory:

```bash
# Verify you're in the right directory
pwd
# Should show: /home/ec2-user/noteapp (or similar)

# List files to verify everything is there
ls -la

# Build the Docker image
docker build -t noteapp:latest .
```

This will take a few minutes to download the Node.js base image and build your container.

## Test the Container Locally

Run the container to test it:

```bash
# Run container with API Gateway URL
docker run -d -p 3000:3000 -e API_GATEWAY_URL=YOUR_API_GATEWAY_URL noteapp:latest

# Check if container is running
docker ps

# Test the application
curl http://localhost:3000
```

You should see the HTML content of your app.

Stop the container:

```bash
docker stop $(docker ps -q --filter ancestor=noteapp:latest)
```

## Summary

You have now:

1. Created an EC2 instance in a public subnet
2. Installed Docker on the EC2 instance
3. Created/cloned the noteapp code
4. Built a Docker container image with your application

The container image `noteapp:latest` is now ready to be pushed to Amazon ECR (Elastic Container Registry) in Lab 6.

__Important__: Keep the EC2 instance running - we'll use it in Lab 6 to push the image to ECR.

[Go to Lab 6](lab6.md)
