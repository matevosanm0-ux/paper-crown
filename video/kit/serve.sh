# . kit/serve.sh : открывает папку репозитория на порту 8123, если она ещё не открыта, и закрывает вместе со сценарием
if ! curl -s -o /dev/null localhost:8123; then
  python3 -m http.server 8123 -d "$(dirname "${BASH_SOURCE[0]}")/../.." > /dev/null 2>&1 & SRV=$!; trap 'kill $SRV' EXIT
  until curl -s -o /dev/null localhost:8123; do sleep .1; done
fi
