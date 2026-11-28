<!--
	@component
	Cahaya scene CRT: ambient lembut (navy), key light hangat, rim oranye, dan satu
	point light kecil sebagai pantulan cahaya layar. Tanpa shadow map real-time.
-->
<script lang="ts">
	import { T } from '@threlte/core';
</script>

<T.HemisphereLight args={['#4a5f86', '#0c0e13', 1.35]} />
<T.DirectionalLight position={[-3.5, 4.5, 5]} intensity={2.2} color="#fff0da" />
<T.DirectionalLight position={[4.5, 2.5, -4]} intensity={3.2} color="#ff8a3d" />
<T.PointLight position={[0.2, 0.1, 1.7]} intensity={3} distance={4.5} decay={2} color="#ffb15c" />
