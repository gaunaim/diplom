import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

document.addEventListener('DOMContentLoaded', () => {
    // Инициализация элементов
    const canvas = document.getElementById('Steve');
    const skinData = document.getElementById('skin-data');
    
    if (!canvas || !skinData) {
        console.error('Не найдены необходимые элементы');
        return;
    }

    // Настройка Three.js
    const scene = new THREE.Scene(); // Создание 3D сцены
    const camera = new THREE.PerspectiveCamera(
        45,
        canvas.clientWidth / canvas.clientHeight,
        0.1,
        1000
    );
    camera.position.set(0, 0, 12); // Позиция камеры

    const renderer = new THREE.WebGLRenderer({
        alpha: true,        // Прозрачный фон
        antialias: true,    // Сглаживание
        canvas: canvas      // Привязка к элементу canvas
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Освещение
    const ambientLight = new THREE.AmbientLight(0x404040, 50);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0xffffff, 1.2);
    pointLight.position.set(0, -3, 7);
    scene.add(pointLight);

    const loader = new GLTFLoader();
    let currentModel = null;

    // Функция загрузки модели
    const loadModel = (modelPath) => {
        const fullPath = `./JS/3D/source/${encodeURI(modelPath)}`;
        
        loader.load(fullPath,
            (gltf) => {
                if (currentModel) scene.remove(currentModel);
                
                currentModel = gltf.scene;
                currentModel.position.set(0, -1, 6);
                currentModel.scale.set(1.2, 1.2, 1.2);
                scene.add(currentModel);
            },
            undefined,
            (error) => {
                console.error('Ошибка загрузки:', error);
                loadFallbackModel();
            }
        );
    };

    // Резервная модель
    const loadFallbackModel = () => {
        console.log('Загрузка базовой модели');
        loader.setPath('./JS/3D/source/models/');
        
        loader.load('base_model.gltf',
            (gltf) => {
                if (currentModel) scene.remove(currentModel);
                currentModel = gltf.scene;
                currentModel.position.set(0, -1, 6);
                currentModel.scale.set(1.2, 1.2, 1.2);
                scene.add(currentModel);
            },
            undefined,
            (error) => {
                console.error('Ошибка базовой модели:', error);
                showError();
            }
        );
    };

    // Обработка ошибок
    const showError = () => {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px;
            background: #ff4444;
            color: white;
            border-radius: 5px;
        `;
        errorDiv.textContent = 'Ошибка загрузки 3D модели!';
        document.body.appendChild(errorDiv);
    };

    // Получение пути модели
    try {
        const modelPath = skinData.dataset.modelPath;
        if (!modelPath) throw new Error('Путь не указан');
        loadModel(modelPath);
    } catch (e) {
        console.error(e);
        loadFallbackModel();
    }

    // Ресайз
    window.addEventListener('resize', () => {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });

    // Анимация
    const animate = () => {
        requestAnimationFrame(animate);
        if (currentModel?.rotation) currentModel.rotation.y += 0.03;
        renderer.render(scene, camera);
    };
    animate();
});