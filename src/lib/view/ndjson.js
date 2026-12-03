// Reads the journal API's newline-delimited JSON as it arrives: stage 1 first, stage 2 on the next line.

/**
 * @param {Response} res
 * @param {(line: any) => void} onLine called for every complete line as soon as it arrives
 */
export async function readLines(res, onLine) {
	if (!res.body) {
		for (const l of (await res.text()).split('\n')) if (l.trim()) onLine(JSON.parse(l));
		return;
	}
	const reader = res.body.getReader();
	const decoder = new TextDecoder();
	let buf = '';
	for (;;) {
		const { done, value } = await reader.read();
		buf += decoder.decode(value, { stream: !done });
		let i;
		while ((i = buf.indexOf('\n')) >= 0) {
			const line = buf.slice(0, i).trim();
			buf = buf.slice(i + 1);
			if (line) onLine(JSON.parse(line));
		}
		if (done) break;
	}
	if (buf.trim()) onLine(JSON.parse(buf));
}
