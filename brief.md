# Requirement:
* tik-tak-tao
* 1 human vs 1 computer
* frontend will be use vue.js , and using simple backend with express
* enviroment Typescript ( both fe and be )
* db: mongoDB
* docker-compose: running mongoDB
* package manager: pnpm

#Data Structure:
* saving human name
* saving score -> metrics is time. model leaderboard get fastest time.
* saving tiktaktao session

Api:
/api/player_assign -> assigning a player into game
/api/player_turn -> for player turn
/api/computer_turn -> is computer turn have need to have same api?
/api/finish -> wrap up the game, save the score
/api/leaderboard -> username , time , get from desc by time
