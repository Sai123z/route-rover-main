import pymysql.cursors

db_config = {
    "host": "localhost",
    "user": "root",
    "password": "",
    "database": "User_Auth"
}

# Connect to the database
db = pymysql.connect(
    host=db_config["host"],
    user=db_config["user"],
    password=db_config["password"],
    database=db_config["database"],
    cursorclass=pymysql.cursors.DictCursor
)
