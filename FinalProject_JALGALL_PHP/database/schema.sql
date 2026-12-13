-- JALGALL database (MySQL / MariaDB from XAMPP): 6 tables
-- "IF NOT EXISTS" means the tables are created only once, data is kept between restarts.
-- InnoDB = the MySQL engine that checks FOREIGN KEY links. utf8mb4 = any language and emoji.

-- 1. Neighborhoods of Almaty (filter on the Listings page)
CREATE TABLE IF NOT EXISTS neighborhoods (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Apartments for rent (Listings cards + Apartment detail page)
CREATE TABLE IF NOT EXISTS apartments (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    title           VARCHAR(150) NOT NULL,
    neighborhood_id INT          NOT NULL,
    address         VARCHAR(200) NOT NULL,
    rooms           INT          NOT NULL,           -- 0 = studio
    bathrooms       INT          NOT NULL,
    area            INT          NOT NULL,           -- square meters
    floor           INT          NOT NULL DEFAULT 1,
    price           INT          NOT NULL,           -- tenge per month
    image           VARCHAR(255) NOT NULL,           -- photo for the card, e.g. img/listing-1.jpg
    description     TEXT,
    amenities       TEXT,                            -- one amenity per line (list on the detail page)
    laundry         TINYINT(1)   NOT NULL DEFAULT 0, -- filters "Amenities" on the Listings page
    parking         TINYINT(1)   NOT NULL DEFAULT 0,
    pets            TINYINT(1)   NOT NULL DEFAULT 0,
    agent           VARCHAR(100),                    -- leasing agent
    available       TINYINT(1)   NOT NULL DEFAULT 1, -- 1 = available, 0 = rented
    FOREIGN KEY (neighborhood_id) REFERENCES neighborhoods(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Registered users (register.html, shown on users.html)
CREATE TABLE IF NOT EXISTS users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,             -- password_hash() result, never the real password
    birth_year    INT          NOT NULL,
    about         TEXT         NOT NULL,             -- "About yourself", at least 30 words
    photo         VARCHAR(255),                      -- path to the uploaded photo, e.g. uploads/user-3.jpg
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Bookings = "Request a tour" on the apartment page (only registered users)
CREATE TABLE IF NOT EXISTS bookings (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    apartment_id INT         NOT NULL,
    user_id      INT         NOT NULL,
    phone        VARCHAR(30) NOT NULL,
    tour_date    DATE        NOT NULL,
    comment      TEXT,
    status       VARCHAR(20) NOT NULL DEFAULT 'new',  -- new / confirmed / cancelled
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (apartment_id) REFERENCES apartments(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Messages = "Lease inquiry form" on the Contact page
CREATE TABLE IF NOT EXISTS messages (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    first_name   VARCHAR(50)  NOT NULL,
    last_name    VARCHAR(50)  NOT NULL,
    email        VARCHAR(150) NOT NULL,
    phone        VARCHAR(30),
    apartment_id INT,                                -- may be empty (NULL) = "Not sure yet"
    move_in      DATE,
    text         TEXT,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (apartment_id) REFERENCES apartments(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Administrators who can log in to the admin panel
CREATE TABLE IF NOT EXISTS admins (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
