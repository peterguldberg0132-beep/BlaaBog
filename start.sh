#!/bin/bash
export PATH="$HOME/.npm-global/bin:$PATH"
export PATH="$PATH:/Users/peterguldberg/.dotnet/tools"

echo "Starter Blå Bog..."
echo ""

cd "$(dirname "$0")/BlaaBogAPI" && dotnet run &
BACKEND_PID=$!
echo "Backend startet (PID: $BACKEND_PID)"

sleep 3

cd "$(dirname "$0")/frontend" && ng serve --port 4200 &
FRONTEND_PID=$!
echo "Frontend startet (PID: $FRONTEND_PID)"
echo ""
echo "Åbn: http://localhost:4200"
echo "API:  http://localhost:5126/api"
echo ""
echo "Admin login: admin@skole.dk / Admin123!"
echo ""
echo "Tryk Ctrl+C for at stoppe begge servere..."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
