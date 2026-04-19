"""
Logging and error handling for production
"""

import logging
import sys
import os
from logging.handlers import RotatingFileHandler
import json
from datetime import datetime

# Create logger
logger = logging.getLogger("ai-decision-platform")
logger.setLevel(logging.INFO)

# Console handler
console_handler = logging.StreamHandler(sys.stdout)
console_handler.setLevel(logging.INFO)

# File handler with rotation
file_handler = RotatingFileHandler(
    os.path.join(os.path.dirname(__file__), "logs", "app.log"),
    maxBytes=10485760,  # 10MB
    backupCount=5
)
file_handler.setLevel(logging.INFO)

# Formatter
formatter = logging.Formatter(
    '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
console_handler.setFormatter(formatter)
file_handler.setFormatter(formatter)

# Add handlers
logger.addHandler(console_handler)
logger.addHandler(file_handler)

class APIError(Exception):
    """Custom API error for consistent error responses"""
    def __init__(self, message: str, status_code: int = 400, error_code: str = "API_ERROR"):
        self.message = message
        self.status_code = status_code
        self.error_code = error_code
        super().__init__(self.message)

def log_request(method: str, path: str, status_code: int, duration: float):
    """Log HTTP request"""
    logger.info(
        f"HTTP {method} {path} - {status_code} - {duration:.2f}ms"
    )

def log_error(error: Exception, context: str = ""):
    """Log error with context"""
    logger.error(
        f"Error in {context}: {str(error)}",
        exc_info=True
    )

def log_api_call(api_name: str, success: bool, duration: float, details: str = ""):
    """Log API calls to external services"""
    logger.info(
        f"API Call: {api_name} - Success: {success} - Duration: {duration:.2f}ms - {details}"
    )

# Ensure logs directory exists
import os
os.makedirs("logs", exist_ok=True)
