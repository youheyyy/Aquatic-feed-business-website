CREATE TABLE warehouse (
    warehouseid SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255),
    employeeid INT,
    is_deleted BOOLEAN DEFAULT FALSE,

    CONSTRAINT fk_warehouse_employee
        FOREIGN KEY (employeeid)
        REFERENCES employees (employeeid)
);

CREATE TABLE warehouse_inventory (
    wh_inventoryid SERIAL PRIMARY KEY,
    warehouseid INT NOT NULL,
    productid INT NOT NULL,
    quantity INT NOT NULL DEFAULT 0,

    CONSTRAINT fk_whinv_warehouse
        FOREIGN KEY (warehouseid)
        REFERENCES warehouse (warehouseid),

    CONSTRAINT fk_whinv_product
        FOREIGN KEY (productid)
        REFERENCES products (productid)
);

CREATE TABLE inventory (
    inventoryid SERIAL PRIMARY KEY,
    productid INT NOT NULL,
    type VARCHAR(30) NOT NULL, -- import / export / adjust
    quantity INT NOT NULL,
    remaining_quantity INT,
    note TEXT,
    createdat TIMESTAMP DEFAULT NOW(),
    userid INT NOT NULL,
    supplierid INT,
    is_deleted BOOLEAN DEFAULT FALSE,

    CONSTRAINT fk_inventory_product
        FOREIGN KEY (productid)
        REFERENCES products (productid),

    CONSTRAINT fk_inventory_user
        FOREIGN KEY (userid)
        REFERENCES users (userid),

    CONSTRAINT fk_inventory_supplier
        FOREIGN KEY (supplierid)
        REFERENCES suppliers (supplierid)
);
