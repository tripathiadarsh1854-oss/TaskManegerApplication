package com.TaskService.task_service;

import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.fasterxml.jackson.datatype.jsr310.ser.LocalDateTimeSerializer;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.concurrent.Executor;

@SpringBootApplication
@EntityScan(basePackages = "com.TaskService.task_service.model")
@EnableJpaRepositories(basePackages = "com.TaskService.task_service.repository")
@EnableAsync
public class TaskServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(TaskServiceApplication.class, args);
    }

    @Bean
    public Executor taskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(2);
        executor.setMaxPoolSize(5);
        executor.setQueueCapacity(500);
        executor.setThreadNamePrefix("TaskThread-");
        executor.initialize();
        return executor;
    }

    @Bean
    public Jackson2ObjectMapperBuilderCustomizer jsonCustomizer() {
        return builder -> {
            JavaTimeModule javaTimeModule = new JavaTimeModule();
            javaTimeModule.addSerializer(LocalDateTime.class, new LocalDateTimeSerializer(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            builder.modules(javaTimeModule);
        };
    }

    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CommandLineRunner resetDatabase(DataSource dataSource) {
        return args -> {
            try (Connection connection = dataSource.getConnection();
                 Statement statement = connection.createStatement()) {
                // Check task table
                ResultSet taskCountRs = statement.executeQuery("SELECT COUNT(*) FROM task");
                taskCountRs.next();
                int taskCount = taskCountRs.getInt(1);

                // Check task_folder table
                ResultSet folderCountRs = statement.executeQuery("SELECT COUNT(*) FROM task_folder");
                folderCountRs.next();
                int folderCount = folderCountRs.getInt(1);

                // Reset task table if empty
                if (taskCount == 0) {
                    statement.executeUpdate("TRUNCATE TABLE task RESTART IDENTITY CASCADE");
                    System.out.println("Task table truncated and sequence reset to 1 (was empty).");
                } else {
                    System.out.println("Task table contains " + taskCount + " rows, skipping reset.");
                }

                // Reset task_folder table if empty
                if (folderCount == 0) {
                    statement.executeUpdate("TRUNCATE TABLE task_folder RESTART IDENTITY CASCADE");
                    System.out.println("Task_folder table truncated and sequence reset to 1 (was empty).");
                } else {
                    System.out.println("Task_folder table contains " + folderCount + " rows, skipping reset.");
                }
            } catch (Exception e) {
                System.err.println("Failed to reset database: " + e.getMessage());
                throw e; // Re-throw for debugging
            }
        };
    }
}