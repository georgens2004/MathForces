#!/bin/sh

HOST=$1
PORT=$2
shift 2

until nc -z $HOST $PORT; do
  echo "Waiting for database to start..."
  sleep 2
done

sleep 10
echo "Database is up - executing command"
exec "$@"
