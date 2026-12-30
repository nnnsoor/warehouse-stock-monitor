-- 1. Active products costing more than 20, most expensive first
SELECT ProductName, UnitPrice
FROM Products
WHERE Discontinued = 0
  AND UnitPrice > 20
ORDER BY UnitPrice DESC;

-- 2. All products in the Seafood category
SELECT p.ProductName, c.CategoryName
FROM Products AS p
INNER JOIN Categories AS c ON c.CategoryID = p.CategoryID
WHERE c.CategoryName = 'Seafood';

-- 3. Active products that need reordering, with category and supplier details
SELECT p.ProductName, c.CategoryName, s.CompanyName, s.Country
FROM Products AS p
INNER JOIN Categories AS c ON c.CategoryID = p.CategoryID
INNER JOIN Suppliers AS s ON s.SupplierID = p.SupplierID
WHERE p.Discontinued = 0
  AND p.UnitsInStock <= p.ReorderLevel;
