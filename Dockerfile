# Use the official k6 image so the container already includes the k6 executable.
FROM grafana/k6:latest

# Keep all framework files in one predictable directory inside the container.
WORKDIR /app/k6-framework

# Copy only the framework because this is the code executed by the k6 command.
COPY k6-framework/ /app/k6-framework/

# Run the requested scenario when Jenkins starts a container from this image.
CMD ["run", "scripts/testGetRatingsWithTag.js"]
