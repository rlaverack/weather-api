#!/bin/bash

# Test script for Weather API
# Make sure the server is running (npm start) before running this script

BASE_URL="http://localhost:3000"

echo "================================"
echo "Weather API Test Script"
echo "================================"
echo ""

echo "1. Testing GET /weather/london (current weather)"
curl -s $BASE_URL/weather/london | python3 -m json.tool
echo ""
echo "---"
echo ""

echo "2. Testing GET /weather/paris/forecast (5-day forecast)"
curl -s $BASE_URL/weather/paris/forecast | python3 -m json.tool
echo ""
echo "---"
echo ""

echo "3. Testing POST /weather/favorites (add London)"
curl -s -X POST $BASE_URL/weather/favorites \
  -H "Content-Type: application/json" \
  -d '{"city": "London"}' | python3 -m json.tool
echo ""
echo "---"
echo ""

echo "4. Testing POST /weather/favorites (add Paris)"
curl -s -X POST $BASE_URL/weather/favorites \
  -H "Content-Type: application/json" \
  -d '{"city": "Paris"}' | python3 -m json.tool
echo ""
echo "---"
echo ""

echo "5. Testing GET /weather/favorites (retrieve all favorites)"
curl -s $BASE_URL/weather/favorites | python3 -m json.tool
echo ""
echo "---"
echo ""

echo "6. Testing error handling (invalid city)"
curl -s $BASE_URL/weather/InvalidCityXYZ | python3 -m json.tool
echo ""
echo "---"
echo ""

echo "7. Testing rate limiting headers (check response headers)"
curl -s -I $BASE_URL/weather/london | grep -i "ratelimit"
echo ""

echo "================================"
echo "Tests Complete!"
echo "================================"
