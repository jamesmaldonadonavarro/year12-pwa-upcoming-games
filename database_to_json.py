import sqlite3
import json

conn = sqlite3.connect("database/games.db")
conn.row_factory = sqlite3.Row

cursor = conn.cursor()

# Join games and developers
cursor.execute("""
    SELECT
        game_info.id,
        game_info.title,
        game_info.genre,
        developers.name AS developer,
        game_info.platform,
        game_info.releaseDate,
        game_info.retailPrice,
        game_info.budgetEstimate
    FROM game_info
    LEFT JOIN developers
    ON game_info.developer = developers.id
""")

game_info = [dict(row) for row in cursor.fetchall()]

# Export to JSON
with open("game_info.json", "w", encoding="utf-8") as file:
    json.dump(game_info, file, indent=4, ensure_ascii=False)

conn.close()

print("Games and developers exported successfully!")
