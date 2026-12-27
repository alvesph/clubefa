FROM mcr.microsoft.com/playwright:v1.62.1-noble
# NSS is the local trust store used by Chromium on Linux.
RUN apt-get update && apt-get install -y --no-install-recommends libnss3-tools && rm -rf /var/lib/apt/lists/*
