FROM python:3.12-slim

WORKDIR /app

# Install system dependencies for cairo
RUN apt-get update && apt-get install -y \
    libcairo2-dev \
    libffi-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python packages
RUN pip install --no-cache-dir cairosvg pillow

# Copy SVG icon
COPY icon.svg /app/

# Generate PNG icons at different sizes
RUN echo 'from cairosvg import svg2png; \
import sys; \
sizes = [16, 48, 128]; \
[svg2png(url="icon.svg", write_to=f"icon{s}.png", output_width=s, output_height=s) or print(f"Created icon{s}.png ({s}x{s})") for s in sizes]' \
| python3

# List generated files
RUN ls -lh icon*.png

CMD ["bash"]
