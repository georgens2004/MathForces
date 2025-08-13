# MathForces

Сайт по аналогии **CodeForces**, только для математических задач, где 
решением задачи является предоставленный ответ (сами задачи подобраны 
такие, чтобы наличие ответа свидетельствовало о наличии решения, 
а не просто "угадывания"). Такое сделано исключительно для 
автоматизации проверки. 

Как и на **CodeForces**, есть возможность составлять контесты 
(с нужным уровнем прав), участвовать в них, а также доступен 
архив с задачами прошедших соревнований.

## Frontend-вид проекта в Figma

[MathForces (figma)](https://www.figma.com/design/C7oQXxYm65GSFrPiwsdGov/MathForces?node-id=0-1&t=5ad0QUxLXqYBFWAt-1)

## Task 3

На данный момент реализовано:
 - Авторизация
 - Просмотр задач
 - Отправка ответа на задачи с моментальной проверкой

Пользователи и задачи (вместе с информацией о решивших) находится в `json-server` с базой `db.json`.

Частично реализован рейтинг, он будет пересчитываться автоматически по результатам контестов (TODO).

## Task 4

Реализован весь frontend.

## Task 5

Реализована страница администрирования (создание, изменение и удаление задач и контестов).

![Admin page](images/admin.png)
![Create Problem Page](images/create-problem.png)
![Problem Created Page](images/problem-created.png)
![Problems 1](images/problems-1.png)
![Problem 1](images/problem-1.png)
![Edit Problem Page](images/edit-problem.png)
![Problem Edited Page](images/problem-edited.png)
![Problem 2](images/problem-2.png)
![Problems 2](images/problems-2.png)

## Task 6

Вдогонку предыдущему заданию: добавлена страница редактирования пользователей в админке.

![Admin page](images/admin-2.png)

Все старые запросы в json-server теперь ходят в новый бэкенд. Вернулась возможность смотреть контесты, таблицу лидеров и решать задачи. 

![Problems Page](images/problems-3.png)
![Problem Page](images/problem-3-1.png)
![Problem Page](images/problem-3-2.png)
![Problem Page](images/problem-4.png)
![Problem Page](images/problems-4.png)
![Leaderboard Page](images/leaderboard.png)
![Contests Page](images/contests.png)

## Task 7

Добавлен полный функционал контестов (участие, регистрация, отсутствие доступа к страницам upcoming контестов, внерейтинговое дорешивание задач), реализовано API для всего. Доработана админка.

![Contests Page](images/task7/contests.png)
![Problems Page](images/task7/problems-1.png)
![Info Page](images/task7/info.png)
![Register Page](images/task7/register-1.png)
![Register Page](images/task7/register-2.png)
![Problems Page](images/task7/problems-2.png)
![Results Page](images/task7/results.png)
