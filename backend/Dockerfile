# Use the official Node.js 18 image.
FROM node:18

# Set the working directory.
WORKDIR /app

# Copy package.json and package-lock.json.
COPY package.json package-lock.json ./

# Install dependencies.
RUN npm install

# Copy the rest of the application code.
COPY . .

# Build the Nest.js application.
RUN npm run build

# Expose the port the app runs on.
EXPOSE 3001

# Start the application.
CMD ["npm", "run", "start"]
