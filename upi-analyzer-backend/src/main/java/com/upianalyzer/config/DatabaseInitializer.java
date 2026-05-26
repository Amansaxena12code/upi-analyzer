package com.upianalyzer.config;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

public class DatabaseInitializer {

    public static void main(String[] args) {
        String dbUrl = "jdbc:mysql://localhost:3306/";
        String username = "root";
        String password = "Engineer@#4599";
        String database = "upi_analyzer";

        try {
            System.out.println("Attempting to connect to MySQL...");
            Connection connection = DriverManager.getConnection(dbUrl, username, password);
            Statement statement = connection.createStatement();

            String createDbSql = "CREATE DATABASE IF NOT EXISTS " + database;
            statement.executeUpdate(createDbSql);
            System.out.println("✓ Database '" + database + "' created successfully!");

            statement.close();
            connection.close();
            System.out.println("✓ Connection closed. Database is ready for application startup.");

        } catch (SQLException e) {
            System.err.println("✗ Error creating database: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
