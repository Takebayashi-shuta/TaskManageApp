//コンテナ起動
docker-compose up -d

//コンテナ停止
docker-compose down

//prisma起動
docker-compose exec web npx prisma migrate dev

//webコンテナの強制再起動
docker-compose restart web


//login,signup機能できた