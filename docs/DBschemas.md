# Database Schema Design

## Table 1 – Users

| Column Name | Data Type            | Description                                                         |
| ----------- | -------------------- | ------------------------------------------------------------------- |
| id          | SERIAL (Primary Key) | Unique ID for each user                                             |
| full_name   | VARCHAR(100)         | User's full name                                                    |
| email       | VARCHAR(100)         | User's email address (Unique)                                       |
| password    | VARCHAR(255)         | Encrypted password                                                  |
| role        | VARCHAR(50)          | User role (User, Tarot Reader, Spiritual Consultant, Administrator) |
| created_at  | TIMESTAMP            | Account creation date and time                                      |

---

## Table 2 – UserProfile

| Column Name    | Data Type                        | Description                |
| -------------- | -------------------------------- | -------------------------- |
| id             | SERIAL (Primary Key)             | Unique profile ID          |
| user_id        | INTEGER (Foreign Key → Users.id) | References the user        |
| age_group      | VARCHAR(30)                      | User's age group           |
| interests      | TEXT                             | User interests             |
| spiritual_goal | TEXT                             | User's spiritual goals     |
| preferences    | TEXT                             | User's reading preferences |

---

## Table 3 – PalmReadings

| Column Name | Data Type                        | Description                          |
| ----------- | -------------------------------- | ------------------------------------ |
| id          | SERIAL (Primary Key)             | Unique palm reading ID               |
| user_id     | INTEGER (Foreign Key → Users.id) | References the user                  |
| image       | VARCHAR(255)                     | Path to uploaded palm image          |
| life_line   | TEXT                             | Life line analysis                   |
| head_line   | TEXT                             | Head line analysis                   |
| heart_line  | TEXT                             | Heart line analysis                  |
| fate_line   | TEXT                             | Fate line analysis                   |
| analysis    | TEXT                             | Complete AI-generated interpretation |
| created_at  | TIMESTAMP                        | Reading date and time                |

---

## Table 4 – TarotReadings

| Column Name    | Data Type                        | Description                       |
| -------------- | -------------------------------- | --------------------------------- |
| id             | SERIAL (Primary Key)             | Unique tarot reading ID           |
| user_id        | INTEGER (Foreign Key → Users.id) | References the user               |
| spread         | VARCHAR(50)                      | Tarot spread type                 |
| selected_cards | TEXT                             | Cards selected during the reading |
| interpretation | TEXT                             | AI-generated tarot interpretation |
| created_at     | TIMESTAMP                        | Reading date and time             |

---

## Table 5 – Recommendations

| Column Name    | Data Type                        | Description                                                   |
| -------------- | -------------------------------- | ------------------------------------------------------------- |
| id             | SERIAL (Primary Key)             | Unique recommendation ID                                      |
| user_id        | INTEGER (Foreign Key → Users.id) | References the user                                           |
| category       | VARCHAR(50)                      | Recommendation category (Career, Health, Relationships, etc.) |
| recommendation | TEXT                             | Personalized recommendation                                   |
| created_at     | TIMESTAMP                        | Recommendation creation date and time                         |

---

## Table 6 – Notifications

| Column Name | Data Type                        | Description                                      |
| ----------- | -------------------------------- | ------------------------------------------------ |
| id          | SERIAL (Primary Key)             | Unique notification ID                           |
| user_id     | INTEGER (Foreign Key → Users.id) | References the user                              |
| title       | VARCHAR(100)                     | Notification title                               |
| message     | TEXT                             | Notification message                             |
| is_read     | BOOLEAN                          | Indicates whether the notification has been read |
| created_at  | TIMESTAMP                        | Notification creation date and time              |

---

## Database Relationships

* One **User** can have one **UserProfile**.
* One **User** can have many **PalmReadings**.
* One **User** can have many **TarotReadings**.
* One **User** can receive many **Recommendations**.
* One **User** can receive many **Notifications**.
