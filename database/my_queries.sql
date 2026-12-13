-- Connect dev table to info table and filters by name, optionally also by genre
SELECT g.game_id, g.title, g.genre, d.name AS developer, g.releaseDate, g.retailPrice, g.budgetEstimate
FROM game_info g
JOIN developers d ON g.developer_id = d.developer_id
WHERE g.title LIKE ? AND (? = '' OR g.genre = ?)
ORDER BY g.title

-- Connects dev table to info table and filters by dev name
SELECT g.game_id, g.title, g.genre, d.name AS developer, g.releaseDate, g.retailPrice, g.budgetEstimate
FROM game_info g
JOIN developers d ON g.developer_id = d.developer_id
WHERE d.name LIKE ? AND (? = '' OR g.genre = ?)
ORDER BY d.name, g.title