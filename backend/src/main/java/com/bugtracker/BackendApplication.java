package com.bugtracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.beans.factory.annotation.Value;
import java.io.File;

@SpringBootApplication
public class BackendApplication implements CommandLineRunner {

    @Value("${app.upload.dir}")
    private String uploadDir;

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }

    @Override
    public void run(String... args) throws Exception {
        // Initialize upload directory
        File dir = new File(uploadDir);
        if (!dir.exists()) {
            boolean created = dir.mkdirs();
            if (created) {
                System.out.println("Upload directory created successfully at: " + uploadDir);
            } else {
                System.err.println("Failed to create upload directory at: " + uploadDir);
            }
        } else {
            System.out.println("Upload directory already exists at: " + uploadDir);
        }
    }
}
